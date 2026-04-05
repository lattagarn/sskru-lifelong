<?php
// backend/api/courses.php

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';

$database = new Database();
$db = $database->getConnection();
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        if (isset($_GET['id'])) {
            getCourse($_GET['id']);
        } else {
            getCourses();
        }
        break;
    case 'POST':
        $user = AuthMiddleware::authenticate(['staff', 'super_admin']);
        createCourse($user);
        break;
    case 'PUT':
        $user = AuthMiddleware::authenticate(['staff', 'super_admin']);
        updateCourse($user);
        break;
    case 'DELETE':
        $user = AuthMiddleware::authenticate(['super_admin']);
        deleteCourse();
        break;
    default:
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
        break;
}

function getCourses()
{
    global $db;

    $category = isset($_GET['category']) ? $_GET['category'] : null;
    $type = isset($_GET['type']) ? $_GET['type'] : null;
    $status = isset($_GET['status']) ? $_GET['status'] : 'published';
    $search = isset($_GET['search']) ? $_GET['search'] : null;
    $page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
    $limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 10;
    $offset = ($page - 1) * $limit;

    $sql = "SELECT c.*, cat.name_th as category_name, cat.name_en as category_name_en,
            u.first_name as instructor_firstname, u.last_name as instructor_lastname
            FROM courses c
            LEFT JOIN course_categories cat ON c.category_id = cat.id
            LEFT JOIN users u ON c.created_by = u.id
            WHERE 1=1";

    $params = [];

    if ($category) {
        $sql .= " AND c.category_id = ?";
        $params[] = $category;
    }

    if ($type) {
        $sql .= " AND c.course_type = ?";
        $params[] = $type;
    }

    if ($status) {
        $sql .= " AND c.status = ?";
        $params[] = $status;
    }

    if ($search) {
        $sql .= " AND (c.title_th LIKE ? OR c.title_en LIKE ? OR c.code LIKE ?)";
        $searchTerm = "%{$search}%";
        $params[] = $searchTerm;
        $params[] = $searchTerm;
        $params[] = $searchTerm;
    }

    // Get total count
    $countSql = str_replace("c.*, cat.name_th as category_name, cat.name_en as category_name_en, u.first_name as instructor_firstname, u.last_name as instructor_lastname", "COUNT(*) as total", $sql);
    $countStmt = $db->prepare($countSql);
    $countStmt->execute($params);
    $total = $countStmt->fetch(PDO::FETCH_ASSOC)['total'];

    // Add pagination
    $sql .= " ORDER BY c.created_at DESC LIMIT ? OFFSET ?";
    $params[] = $limit;
    $params[] = $offset;

    $stmt = $db->prepare($sql);
    $stmt->execute($params);
    $courses = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'status' => 'success',
        'data' => $courses,
        'pagination' => [
            'page' => $page,
            'limit' => $limit,
            'total' => (int)$total,
            'pages' => ceil($total / $limit)
        ]
    ]);
}

function getCourse($id)
{
    global $db;

    $sql = "SELECT c.*, 
            cat.name_th as category_name, 
            cat.name_en as category_name_en,
            u.first_name as instructor_firstname, 
            u.last_name as instructor_lastname,
            u.email as instructor_email,
            u.profile_image as instructor_image,
            (SELECT COUNT(*) FROM enrollments WHERE course_id = c.id AND status = 'approved') as enrolled_count
            FROM courses c
            LEFT JOIN course_categories cat ON c.category_id = cat.id
            LEFT JOIN users u ON c.created_by = u.id
            WHERE c.id = ?";

    $stmt = $db->prepare($sql);
    $stmt->execute([$id]);
    $course = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($course) {
        // Get lessons
        $lessonSql = "SELECT * FROM lessons WHERE course_id = ? AND status = 'active' ORDER BY sort_order";
        $lessonStmt = $db->prepare($lessonSql);
        $lessonStmt->execute([$id]);
        $course['lessons'] = $lessonStmt->fetchAll(PDO::FETCH_ASSOC);

        // Get assessments
        $assessmentSql = "SELECT * FROM assessments WHERE course_id = ? ORDER BY created_at";
        $assessmentStmt = $db->prepare($assessmentSql);
        $assessmentStmt->execute([$id]);
        $course['assessments'] = $assessmentStmt->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode(['status' => 'success', 'data' => $course]);
    } else {
        http_response_code(404);
        echo json_encode(['status' => 'error', 'message' => 'Course not found']);
    }
}

function createCourse($user)
{
    global $db;

    $data = json_decode(file_get_contents("php://input"), true);

    $required_fields = ['code', 'title_th', 'course_type', 'price'];
    foreach ($required_fields as $field) {
        if (!isset($data[$field]) || empty($data[$field])) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => "Field {$field} is required"]);
            return;
        }
    }

    // Handle thumbnail upload
    $thumbnail = null;
    if (isset($_FILES['thumbnail'])) {
        $target_dir = "../uploads/courses/";
        if (!file_exists($target_dir)) {
            mkdir($target_dir, 0777, true);
        }
        $extension = pathinfo($_FILES["thumbnail"]["name"], PATHINFO_EXTENSION);
        $filename = uniqid() . '.' . $extension;
        $target_file = $target_dir . $filename;

        if (move_uploaded_file($_FILES["thumbnail"]["tmp_name"], $target_file)) {
            $thumbnail = 'uploads/courses/' . $filename;
        }
    }

    $sql = "INSERT INTO courses (code, category_id, title_th, title_en, description, objectives, 
            duration_hours, duration_days, credit, price, course_type, level, thumbnail, 
            curriculum, requirements, evaluation_method, max_students, start_date, end_date, status, created_by)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

    $stmt = $db->prepare($sql);

    try {
        $stmt->execute([
            $data['code'],
            $data['category_id'] ?? null,
            $data['title_th'],
            $data['title_en'] ?? null,
            $data['description'] ?? null,
            $data['objectives'] ?? null,
            $data['duration_hours'] ?? null,
            $data['duration_days'] ?? null,
            $data['credit'] ?? 0,
            $data['price'] ?? 0,
            $data['course_type'],
            $data['level'] ?? 'beginner',
            $thumbnail ?? $data['thumbnail'] ?? null,
            $data['curriculum'] ?? null,
            $data['requirements'] ?? null,
            $data['evaluation_method'] ?? null,
            $data['max_students'] ?? 30,
            $data['start_date'] ?? null,
            $data['end_date'] ?? null,
            $data['status'] ?? 'draft',
            $user['id']
        ]);

        $course_id = $db->lastInsertId();

        echo json_encode([
            'status' => 'success',
            'message' => 'Course created successfully',
            'data' => ['id' => $course_id]
        ]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
    }
}

function updateCourse($user)
{
    global $db;

    $data = json_decode(file_get_contents("php://input"), true);

    if (!isset($data['id'])) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Course ID is required']);
        return;
    }

    $sql = "UPDATE courses SET 
            code = ?, category_id = ?, title_th = ?, title_en = ?, description = ?, 
            objectives = ?, duration_hours = ?, duration_days = ?, credit = ?, 
            price = ?, course_type = ?, level = ?, thumbnail = ?, curriculum = ?, 
            requirements = ?, evaluation_method = ?, max_students = ?, 
            start_date = ?, end_date = ?, status = ?
            WHERE id = ?";

    $stmt = $db->prepare($sql);

    try {
        $stmt->execute([
            $data['code'],
            $data['category_id'] ?? null,
            $data['title_th'],
            $data['title_en'] ?? null,
            $data['description'] ?? null,
            $data['objectives'] ?? null,
            $data['duration_hours'] ?? null,
            $data['duration_days'] ?? null,
            $data['credit'] ?? 0,
            $data['price'] ?? 0,
            $data['course_type'],
            $data['level'] ?? 'beginner',
            $data['thumbnail'] ?? null,
            $data['curriculum'] ?? null,
            $data['requirements'] ?? null,
            $data['evaluation_method'] ?? null,
            $data['max_students'] ?? 30,
            $data['start_date'] ?? null,
            $data['end_date'] ?? null,
            $data['status'] ?? 'draft',
            $data['id']
        ]);

        echo json_encode([
            'status' => 'success',
            'message' => 'Course updated successfully'
        ]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
    }
}

function deleteCourse()
{
    global $db;

    $data = json_decode(file_get_contents("php://input"), true);

    if (!isset($data['id'])) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Course ID is required']);
        return;
    }

    $sql = "DELETE FROM courses WHERE id = ?";
    $stmt = $db->prepare($sql);

    try {
        $stmt->execute([$data['id']]);
        echo json_encode([
            'status' => 'success',
            'message' => 'Course deleted successfully'
        ]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
    }
}
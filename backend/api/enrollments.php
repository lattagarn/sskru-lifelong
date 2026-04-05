<?php
// backend/api/enrollments.php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';

$database = new Database();
$db = $database->getConnection();
$method = $_SERVER['REQUEST_METHOD'];
$user = AuthMiddleware::authenticate();

switch ($method) {
    case 'GET':
        if (isset($_GET['id'])) {
            getEnrollment($_GET['id']);
        } else {
            getUserEnrollments();
        }
        break;
    case 'POST':
        createEnrollment();
        break;
    case 'PUT':
        updateEnrollment();
        break;
    default:
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
}

function getUserEnrollments()
{
    global $db, $user;

    $status = isset($_GET['status']) ? $_GET['status'] : null;

    $sql = "SELECT e.*, c.title_th, c.title_en, c.thumbnail, c.duration_hours, c.credit,
            c.course_type, c.level,
            (SELECT COUNT(*) FROM lessons WHERE course_id = c.id) as total_lessons,
            (SELECT COUNT(*) FROM lesson_progress lp 
             JOIN lessons l ON lp.lesson_id = l.id 
             WHERE lp.enrollment_id = e.id AND lp.completed = 1) as completed_lessons
            FROM enrollments e
            JOIN courses c ON e.course_id = c.id
            WHERE e.user_id = ?";

    $params = [$user['id']];

    if ($status) {
        $sql .= " AND e.status = ?";
        $params[] = $status;
    }

    $sql .= " ORDER BY e.enrollment_date DESC";

    $stmt = $db->prepare($sql);
    $stmt->execute($params);
    $enrollments = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Calculate progress for each enrollment
    foreach ($enrollments as &$enrollment) {
        if ($enrollment['total_lessons'] > 0) {
            $enrollment['progress'] = round(($enrollment['completed_lessons'] / $enrollment['total_lessons']) * 100);
        } else {
            $enrollment['progress'] = 0;
        }
    }

    echo json_encode([
        'status' => 'success',
        'data' => $enrollments
    ]);
}

function getEnrollment($id)
{
    global $db, $user;

    $sql = "SELECT e.*, c.*,
            (SELECT COUNT(*) FROM lessons WHERE course_id = c.id) as total_lessons,
            (SELECT COUNT(*) FROM lesson_progress lp 
             JOIN lessons l ON lp.lesson_id = l.id 
             WHERE lp.enrollment_id = e.id AND lp.completed = 1) as completed_lessons
            FROM enrollments e
            JOIN courses c ON e.course_id = c.id
            WHERE e.id = ? AND e.user_id = ?";

    $stmt = $db->prepare($sql);
    $stmt->execute([$id, $user['id']]);

    if ($stmt->rowCount() > 0) {
        $enrollment = $stmt->fetch(PDO::FETCH_ASSOC);

        // Get lesson progress
        $progressSql = "SELECT l.*, lp.completed, lp.watched_duration, lp.last_watched
                       FROM lessons l
                       LEFT JOIN lesson_progress lp ON l.id = lp.lesson_id AND lp.enrollment_id = ?
                       WHERE l.course_id = ? AND l.status = 'active'
                       ORDER BY l.sort_order";
        $progressStmt = $db->prepare($progressSql);
        $progressStmt->execute([$id, $enrollment['course_id']]);
        $enrollment['lessons'] = $progressStmt->fetchAll(PDO::FETCH_ASSOC);

        // Get assessment results
        $assessmentSql = "SELECT a.*, ar.score, ar.max_score, ar.percentage, ar.passed, ar.completed_at
                         FROM assessments a
                         LEFT JOIN assessment_results ar ON a.id = ar.assessment_id AND ar.enrollment_id = ?
                         WHERE a.course_id = ?";
        $assessmentStmt = $db->prepare($assessmentSql);
        $assessmentStmt->execute([$id, $enrollment['course_id']]);
        $enrollment['assessments'] = $assessmentStmt->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode([
            'status' => 'success',
            'data' => $enrollment
        ]);
    } else {
        http_response_code(404);
        echo json_encode(['status' => 'error', 'message' => 'Enrollment not found']);
    }
}

function createEnrollment()
{
    global $db, $user;

    $data = json_decode(file_get_contents("php://input"), true);

    if (!isset($data['course_id'])) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Course ID required']);
        return;
    }

    // Check if already enrolled
    $checkSql = "SELECT id FROM enrollments WHERE user_id = ? AND course_id = ?";
    $checkStmt = $db->prepare($checkSql);
    $checkStmt->execute([$user['id'], $data['course_id']]);

    if ($checkStmt->rowCount() > 0) {
        http_response_code(409);
        echo json_encode(['status' => 'error', 'message' => 'Already enrolled in this course']);
        return;
    }

    // Get course price
    $courseSql = "SELECT price FROM courses WHERE id = ? AND status = 'published'";
    $courseStmt = $db->prepare($courseSql);
    $courseStmt->execute([$data['course_id']]);
    $course = $courseStmt->fetch(PDO::FETCH_ASSOC);

    if (!$course) {
        http_response_code(404);
        echo json_encode(['status' => 'error', 'message' => 'Course not found']);
        return;
    }

    // Create enrollment
    $status = $course['price'] > 0 ? 'pending' : 'approved';
    $payment_status = $course['price'] > 0 ? 'pending' : 'paid';

    $sql = "INSERT INTO enrollments (user_id, course_id, status, payment_status, enrollment_date)
            VALUES (?, ?, ?, ?, NOW())";
    $stmt = $db->prepare($sql);

    try {
        $stmt->execute([$user['id'], $data['course_id'], $status, $payment_status]);
        $enrollment_id = $db->lastInsertId();

        // If free course, create initial lesson progress records
        if ($course['price'] == 0) {
            createInitialProgress($enrollment_id, $data['course_id']);
        }

        echo json_encode([
            'status' => 'success',
            'message' => 'Enrollment created successfully',
            'data' => [
                'id' => $enrollment_id,
                'requires_payment' => $course['price'] > 0
            ]
        ]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
    }
}

function createInitialProgress($enrollment_id, $course_id)
{
    global $db;

    // Get all lessons for the course
    $lessonSql = "SELECT id FROM lessons WHERE course_id = ?";
    $lessonStmt = $db->prepare($lessonSql);
    $lessonStmt->execute([$course_id]);
    $lessons = $lessonStmt->fetchAll(PDO::FETCH_ASSOC);

    // Create progress records
    $insertSql = "INSERT INTO lesson_progress (enrollment_id, lesson_id, completed, watched_duration, last_watched)
                  VALUES (?, ?, 0, 0, NOW())";
    $insertStmt = $db->prepare($insertSql);

    foreach ($lessons as $lesson) {
        $insertStmt->execute([$enrollment_id, $lesson['id']]);
    }
}

function updateEnrollment()
{
    global $db, $user;

    $data = json_decode(file_get_contents("php://input"), true);

    if (!isset($data['id'])) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Enrollment ID required']);
        return;
    }

    // Verify ownership
    $checkSql = "SELECT id FROM enrollments WHERE id = ? AND user_id = ?";
    $checkStmt = $db->prepare($checkSql);
    $checkStmt->execute([$data['id'], $user['id']]);

    if ($checkStmt->rowCount() == 0) {
        http_response_code(403);
        echo json_encode(['status' => 'error', 'message' => 'Unauthorized']);
        return;
    }

    // Update progress
    if (isset($data['lesson_id']) && isset($data['completed'])) {
        updateLessonProgress($data['id'], $data['lesson_id'], $data['completed']);
    }
}

function updateLessonProgress($enrollment_id, $lesson_id, $completed)
{
    global $db;

    $sql = "UPDATE lesson_progress 
            SET completed = ?, 
                completed_at = CASE WHEN ? = 1 THEN NOW() ELSE NULL END,
                last_watched = NOW()
            WHERE enrollment_id = ? AND lesson_id = ?";
    $stmt = $db->prepare($sql);
    $stmt->execute([$completed, $completed, $enrollment_id, $lesson_id]);

    // Check if all lessons completed
    checkCourseCompletion($enrollment_id);

    echo json_encode([
        'status' => 'success',
        'message' => 'Progress updated'
    ]);
}

function checkCourseCompletion($enrollment_id)
{
    global $db;

    // Get total lessons and completed lessons
    $sql = "SELECT 
            (SELECT COUNT(*) FROM lessons l 
             JOIN courses c ON l.course_id = c.id 
             JOIN enrollments e ON c.id = e.course_id 
             WHERE e.id = ?) as total,
            (SELECT COUNT(*) FROM lesson_progress 
             WHERE enrollment_id = ? AND completed = 1) as completed";
    $stmt = $db->prepare($sql);
    $stmt->execute([$enrollment_id, $enrollment_id]);
    $result = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($result['total'] > 0 && $result['total'] == $result['completed']) {
        // Update enrollment status to completed
        $updateSql = "UPDATE enrollments SET status = 'completed', completion_date = NOW() 
                      WHERE id = ? AND status != 'completed'";
        $updateStmt = $db->prepare($updateSql);
        $updateStmt->execute([$enrollment_id]);

        // Generate certificate
        generateCertificate($enrollment_id);
    }
}

function generateCertificate($enrollment_id)
{
    global $db;

    // Check if certificate already exists
    $checkSql = "SELECT id FROM certificates WHERE enrollment_id = ?";
    $checkStmt = $db->prepare($checkSql);
    $checkStmt->execute([$enrollment_id]);

    if ($checkStmt->rowCount() > 0) {
        return;
    }

    // Get enrollment and user details
    $sql = "SELECT e.*, u.first_name, u.last_name, u.email,
            c.title_th as course_name, c.code as course_code
            FROM enrollments e
            JOIN users u ON e.user_id = u.id
            JOIN courses c ON e.course_id = c.id
            WHERE e.id = ?";
    $stmt = $db->prepare($sql);
    $stmt->execute([$enrollment_id]);
    $data = $stmt->fetch(PDO::FETCH_ASSOC);

    // Generate certificate number
    $cert_number = 'CERT-' . date('Y') . '-' . str_pad($enrollment_id, 6, '0', STR_PAD_LEFT);

    // Insert certificate
    $insertSql = "INSERT INTO certificates (enrollment_id, certificate_number, issue_date)
                  VALUES (?, ?, CURDATE())";
    $insertStmt = $db->prepare($insertSql);
    $insertStmt->execute([$enrollment_id, $cert_number]);

    // Update enrollment
    $updateSql = "UPDATE enrollments SET certificate_issued = 1, certificate_number = ? 
                  WHERE id = ?";
    $updateStmt = $db->prepare($updateSql);
    $updateStmt->execute([$cert_number, $enrollment_id]);

    // TODO: Generate PDF certificate
}

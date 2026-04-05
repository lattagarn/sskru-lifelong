<?php
// backend/api/admin/users.php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

error_reporting(E_ALL);
ini_set('display_errors', 1);

// แก้ไข path ให้ถูกต้อง
require_once dirname(dirname(__DIR__)) . '/config/database.php';
require_once dirname(dirname(__DIR__)) . '/middleware/auth.php';

// ตรวจสอบ JWT token และสิทธิ์ super_admin
$user = AuthMiddleware::authenticate();

if (!$user) {
    http_response_code(401);
    echo json_encode([
        'status' => 'error',
        'message' => 'Unauthorized'
    ]);
    exit;
}

// ตรวจสอบว่าเป็น super_admin
if ($user['role'] !== 'super_admin') {
    http_response_code(403);
    echo json_encode([
        'status' => 'error',
        'message' => 'Insufficient permissions. Super admin required.'
    ]);
    exit;
}

$database = new Database();
$db = $database->getConnection();

if (!$db) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'Database connection failed'
    ]);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        if (isset($_GET['user_id'])) {
            getUserDetail($_GET['user_id'], $db);
        } else {
            getAllUsers($db);
        }
        break;
    case 'POST':
    case 'PUT':
        updateUser($db);
        break;
    case 'DELETE':
        deleteUser($db);
        break;
    default:
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
}

function getAllUsers($db)
{
    $page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
    $limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 10;
    $offset = ($page - 1) * $limit;
    $search = isset($_GET['search']) ? $_GET['search'] : '';
    $role = isset($_GET['role']) ? $_GET['role'] : '';
    $status = isset($_GET['status']) ? $_GET['status'] : '';

    $query = "SELECT 
                u.id, 
                u.username, 
                u.email, 
                u.first_name, 
                u.last_name, 
                u.phone, 
                u.role, 
                u.status, 
                u.created_at,
                u.last_login,
                (SELECT COUNT(*) FROM enrollments WHERE user_id = u.id) as total_enrollments,
                (SELECT COUNT(*) FROM enrollments WHERE user_id = u.id AND status = 'completed') as completed_courses
              FROM users u
              WHERE 1=1";

    $params = [];

    if ($search) {
        $query .= " AND (u.username LIKE :search OR u.email LIKE :search OR u.first_name LIKE :search OR u.last_name LIKE :search)";
        $params[':search'] = "%$search%";
    }

    if ($role) {
        $query .= " AND u.role = :role";
        $params[':role'] = $role;
    }

    if ($status) {
        $query .= " AND u.status = :status";
        $params[':status'] = $status;
    }

    $query .= " ORDER BY u.created_at DESC LIMIT :limit OFFSET :offset";

    $stmt = $db->prepare($query);
    foreach ($params as $key => $value) {
        $stmt->bindValue($key, $value);
    }
    $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
    $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
    $stmt->execute();

    $users = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Get total count
    $countQuery = "SELECT COUNT(*) as total FROM users u WHERE 1=1";
    $countParams = [];

    if ($search) {
        $countQuery .= " AND (u.username LIKE :search OR u.email LIKE :search OR u.first_name LIKE :search OR u.last_name LIKE :search)";
        $countParams[':search'] = "%$search%";
    }
    if ($role) {
        $countQuery .= " AND u.role = :role";
        $countParams[':role'] = $role;
    }
    if ($status) {
        $countQuery .= " AND u.status = :status";
        $countParams[':status'] = $status;
    }

    $countStmt = $db->prepare($countQuery);
    foreach ($countParams as $key => $value) {
        $countStmt->bindValue($key, $value);
    }
    $countStmt->execute();
    $total = $countStmt->fetch(PDO::FETCH_ASSOC)['total'];

    echo json_encode([
        'status' => 'success',
        'data' => $users,
        'pagination' => [
            'page' => $page,
            'limit' => $limit,
            'total' => (int)$total,
            'pages' => ceil($total / $limit)
        ]
    ]);
}

function getUserDetail($userId, $db)
{
    $userQuery = "SELECT id, username, email, first_name, last_name, phone, role, status, created_at, last_login 
                  FROM users WHERE id = :id";
    $userStmt = $db->prepare($userQuery);
    $userStmt->bindParam(':id', $userId);
    $userStmt->execute();

    if ($userStmt->rowCount() === 0) {
        http_response_code(404);
        echo json_encode(['status' => 'error', 'message' => 'User not found']);
        return;
    }

    $user = $userStmt->fetch(PDO::FETCH_ASSOC);

    // ดึงข้อมูลการลงทะเบียนเรียน
    $enrollQuery = "SELECT 
                        e.id as enrollment_id,
                        e.enrollment_date,
                        e.status as enrollment_status,
                        e.progress_percent,
                        e.payment_status,
                        c.id as course_id,
                        c.code,
                        c.title_th,
                        c.duration_hours,
                        c.credit
                    FROM enrollments e
                    JOIN courses c ON e.course_id = c.id
                    WHERE e.user_id = :user_id
                    ORDER BY e.enrollment_date DESC";

    $enrollStmt = $db->prepare($enrollQuery);
    $enrollStmt->bindParam(':user_id', $userId);
    $enrollStmt->execute();
    $user['enrollments'] = $enrollStmt->fetchAll(PDO::FETCH_ASSOC);

    // ดึงใบประกาศ
    $certQuery = "SELECT 
                    cert.id,
                    cert.certificate_number,
                    cert.issue_date,
                    c.title_th as course_title
                  FROM certificates cert
                  JOIN enrollments e ON cert.enrollment_id = e.id
                  JOIN courses c ON e.course_id = c.id
                  WHERE e.user_id = :user_id
                  ORDER BY cert.issue_date DESC";

    $certStmt = $db->prepare($certQuery);
    $certStmt->bindParam(':user_id', $userId);
    $certStmt->execute();
    $user['certificates'] = $certStmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'status' => 'success',
        'data' => $user
    ]);
}

function updateUser($db)
{
    $input = json_decode(file_get_contents('php://input'), true);

    if (!isset($input['id'])) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'User ID required']);
        return;
    }

    $userId = $input['id'];
    $updateFields = [];
    $params = [':id' => $userId];

    $allowedFields = ['first_name', 'last_name', 'phone', 'role', 'status'];
    foreach ($allowedFields as $field) {
        if (isset($input[$field])) {
            $updateFields[] = "$field = :$field";
            $params[":$field"] = $input[$field];
        }
    }

    // Handle password update
    if (isset($input['password']) && !empty($input['password'])) {
        $hashedPassword = password_hash($input['password'], PASSWORD_DEFAULT);
        $updateFields[] = "password = :password";
        $params[':password'] = $hashedPassword;
    }

    if (empty($updateFields)) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'No fields to update']);
        return;
    }

    $query = "UPDATE users SET " . implode(', ', $updateFields) . " WHERE id = :id";
    $stmt = $db->prepare($query);

    try {
        $stmt->execute($params);
        echo json_encode(['status' => 'success', 'message' => 'User updated successfully']);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['status' => 'error', 'message' => 'Update failed: ' . $e->getMessage()]);
    }
}

function deleteUser($db)
{
    $input = json_decode(file_get_contents('php://input'), true);

    if (!isset($input['id'])) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'User ID required']);
        return;
    }

    $userId = $input['id'];

    // ตรวจสอบว่าเป็น super_admin หรือไม่ (ห้ามลบตัวเอง)
    $checkQuery = "SELECT role FROM users WHERE id = :id";
    $checkStmt = $db->prepare($checkQuery);
    $checkStmt->bindParam(':id', $userId);
    $checkStmt->execute();
    $user = $checkStmt->fetch(PDO::FETCH_ASSOC);

    if ($user && $user['role'] === 'super_admin') {
        http_response_code(403);
        echo json_encode(['status' => 'error', 'message' => 'Cannot delete super admin']);
        return;
    }

    // ตรวจสอบว่ามีการลงทะเบียนหรือไม่
    $checkEnrollQuery = "SELECT COUNT(*) as count FROM enrollments WHERE user_id = :id";
    $checkEnrollStmt = $db->prepare($checkEnrollQuery);
    $checkEnrollStmt->bindParam(':id', $userId);
    $checkEnrollStmt->execute();
    $enrollCount = $checkEnrollStmt->fetch(PDO::FETCH_ASSOC)['count'];

    if ($enrollCount > 0) {
        // Soft delete - deactivate
        $updateQuery = "UPDATE users SET status = 'inactive' WHERE id = :id";
        $updateStmt = $db->prepare($updateQuery);
        $updateStmt->bindParam(':id', $userId);
        $updateStmt->execute();

        echo json_encode(['status' => 'success', 'message' => 'User deactivated successfully']);
    } else {
        // Hard delete
        $deleteQuery = "DELETE FROM users WHERE id = :id";
        $deleteStmt = $db->prepare($deleteQuery);
        $deleteStmt->bindParam(':id', $userId);
        $deleteStmt->execute();

        echo json_encode(['status' => 'success', 'message' => 'User deleted successfully']);
    }
}

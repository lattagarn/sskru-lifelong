<?php
// backend/api/check-enrollment.php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';

// ตรวจสอบ JWT token
$user = AuthMiddleware::authenticate();

if (!$user) {
    http_response_code(401);
    echo json_encode([
        'status' => 'error',
        'message' => 'กรุณาเข้าสู่ระบบ'
    ]);
    exit;
}

$userId = $user['id'];
$courseId = isset($_GET['course_id']) ? (int)$_GET['course_id'] : 0;

if ($courseId <= 0) {
    http_response_code(400);
    echo json_encode([
        'status' => 'error',
        'message' => 'กรุณาระบุหลักสูตร'
    ]);
    exit;
}

$database = new Database();
$db = $database->getConnection();

if (!$db) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'ไม่สามารถเชื่อมต่อฐานข้อมูลได้'
    ]);
    exit;
}

try {
    // ตรวจสอบการลงทะเบียน
    $query = "SELECT id, status, payment_status, progress_percent 
              FROM enrollments 
              WHERE user_id = :user_id AND course_id = :course_id";

    $stmt = $db->prepare($query);
    $stmt->bindParam(':user_id', $userId);
    $stmt->bindParam(':course_id', $courseId);
    $stmt->execute();

    if ($stmt->rowCount() > 0) {
        $enrollment = $stmt->fetch(PDO::FETCH_ASSOC);
        echo json_encode([
            'status' => 'success',
            'enrolled' => true,
            'data' => $enrollment
        ]);
    } else {
        echo json_encode([
            'status' => 'success',
            'enrolled' => false
        ]);
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}

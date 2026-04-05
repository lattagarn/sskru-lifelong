<?php
// backend/api/user/my-certificates.php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

error_reporting(E_ALL);
ini_set('display_errors', 1);

// แก้ไข path ให้ถูกต้อง
require_once dirname(dirname(__DIR__)) . '/config/database.php';
require_once dirname(dirname(__DIR__)) . '/middleware/auth.php';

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

$database = new Database();
$db = $database->getConnection();

try {
    $query = "SELECT 
                cert.*,
                c.title_th as course_title,
                c.code as course_code,
                c.credit as course_credit,
                e.completion_date
              FROM certificates cert
              JOIN enrollments e ON cert.enrollment_id = e.id
              JOIN courses c ON e.course_id = c.id
              WHERE e.user_id = :user_id
              ORDER BY cert.issue_date DESC";

    $stmt = $db->prepare($query);
    $stmt->bindParam(':user_id', $userId);
    $stmt->execute();
    $certificates = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'status' => 'success',
        'data' => $certificates,
        'count' => count($certificates)
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}

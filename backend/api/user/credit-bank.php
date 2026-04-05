<?php
// backend/api/credit-bank.php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// เปิด error reporting
error_reporting(E_ALL);
ini_set('display_errors', 1);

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

try {
    // ดึงข้อมูลคลังหน่วยกิตของผู้ใช้
    $query = "SELECT 
                cb.*,
                c.title_th as course_title,
                c.code as course_code,
                c.credit as course_credit
              FROM credit_bank cb
              LEFT JOIN courses c ON cb.course_id = c.id
              WHERE cb.user_id = :user_id
              ORDER BY cb.earned_date DESC";

    $stmt = $db->prepare($query);
    $stmt->bindParam(':user_id', $userId);
    $stmt->execute();
    $transactions = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // คำนวณสถิติ
    $total_credits = 0;
    $active_credits = 0;
    $used_credits = 0;
    $expired_credits = 0;

    foreach ($transactions as $transaction) {
        $total_credits += $transaction['credits_earned'];

        switch ($transaction['status']) {
            case 'active':
                $active_credits += $transaction['credits_earned'];
                break;
            case 'used':
                $used_credits += $transaction['credits_earned'];
                break;
            case 'expired':
                $expired_credits += $transaction['credits_earned'];
                break;
        }
    }

    // ดึงข้อมูลหลักสูตรที่สะสมหน่วยกิตแล้ว
    $coursesQuery = "SELECT DISTINCT 
                        c.id,
                        c.title_th,
                        c.code,
                        c.credit as credits
                     FROM credit_bank cb
                     JOIN courses c ON cb.course_id = c.id
                     WHERE cb.user_id = :user_id AND cb.status = 'active'
                     ORDER BY cb.earned_date DESC";

    $coursesStmt = $db->prepare($coursesQuery);
    $coursesStmt->bindParam(':user_id', $userId);
    $coursesStmt->execute();
    $courses = $coursesStmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'status' => 'success',
        'data' => [
            'total_credits' => (int)$total_credits,
            'active_credits' => (int)$active_credits,
            'used_credits' => (int)$used_credits,
            'expired_credits' => (int)$expired_credits,
            'transactions' => $transactions,
            'courses' => $courses
        ]
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}

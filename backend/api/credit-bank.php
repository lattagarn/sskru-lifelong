<?php
// backend/api/credit-bank.php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST");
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
        getUserCredits();
        break;
    case 'POST':
        if (isset($_GET['transfer'])) {
            requestCreditTransfer();
        }
        break;
    default:
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
}

function getUserCredits()
{
    global $db, $user;

    // Get all earned credits
    $sql = "SELECT cb.*, c.title_th as course_name, c.code as course_code,
            c.duration_hours, c.level
            FROM credit_bank cb
            JOIN courses c ON cb.course_id = c.id
            WHERE cb.user_id = ?
            ORDER BY cb.earned_date DESC";

    $stmt = $db->prepare($sql);
    $stmt->execute([$user['id']]);
    $credits = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Calculate total active credits
    $totalSql = "SELECT SUM(credits_earned) as total
                 FROM credit_bank
                 WHERE user_id = ? AND status = 'active'";
    $totalStmt = $db->prepare($totalSql);
    $totalStmt->execute([$user['id']]);
    $total = $totalStmt->fetch(PDO::FETCH_ASSOC);

    echo json_encode([
        'status' => 'success',
        'data' => [
            'total_credits' => (int)($total['total'] ?? 0),
            'transactions' => $credits
        ]
    ]);
}

function requestCreditTransfer()
{
    global $db, $user;

    $data = json_decode(file_get_contents("php://input"), true);

    if (!isset($data['credit_ids']) || !isset($data['target_program'])) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Missing required fields']);
        return;
    }

    // Verify credits belong to user and are active
    $placeholders = implode(',', array_fill(0, count($data['credit_ids']), '?'));
    $checkSql = "SELECT SUM(credits_earned) as total
                 FROM credit_bank
                 WHERE id IN ($placeholders) AND user_id = ? AND status = 'active'";

    $params = array_merge($data['credit_ids'], [$user['id']]);
    $checkStmt = $db->prepare($checkSql);
    $checkStmt->execute($params);
    $result = $checkStmt->fetch(PDO::FETCH_ASSOC);

    if (!$result['total']) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Invalid credits selected']);
        return;
    }

    // Create transfer request (you might want to create a separate table for transfer requests)
    // For now, just update credit status
    $updateSql = "UPDATE credit_bank SET status = 'used' WHERE id IN ($placeholders)";
    $updateStmt = $db->prepare($updateSql);
    $updateStmt->execute($data['credit_ids']);

    // Create notification
    $notifySql = "INSERT INTO notifications (user_id, title, message, type)
                  VALUES (?, 'คำขอเทียบโอนหน่วยกิต', ?, 'success')";
    $notifyStmt = $db->prepare($notifySql);

    $message = "คุณได้ส่งคำขอเทียบโอนหน่วยกิตจำนวน {$result['total']} หน่วยกิต ไปยังหลักสูตร {$data['target_program']}";
    $notifyStmt->execute([$user['id'], $message]);

    echo json_encode([
        'status' => 'success',
        'message' => 'Credit transfer request submitted successfully',
        'total_credits' => $result['total']
    ]);
}

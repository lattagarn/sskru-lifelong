<?php
// backend/api/payments.php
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
        if (isset($_GET['enrollment_id'])) {
            getPaymentByEnrollment($_GET['enrollment_id']);
        } else {
            getUserPayments();
        }
        break;
    case 'POST':
        createPayment();
        break;
    default:
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
}

function getUserPayments()
{
    global $db, $user;

    $sql = "SELECT p.*, c.title_th as course_name, c.code as course_code
            FROM payments p
            JOIN enrollments e ON p.enrollment_id = e.id
            JOIN courses c ON e.course_id = c.id
            WHERE e.user_id = ?
            ORDER BY p.created_at DESC";

    $stmt = $db->prepare($sql);
    $stmt->execute([$user['id']]);
    $payments = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'status' => 'success',
        'data' => $payments
    ]);
}

function getPaymentByEnrollment($enrollment_id)
{
    global $db, $user;

    $sql = "SELECT p.* FROM payments p
            JOIN enrollments e ON p.enrollment_id = e.id
            WHERE p.enrollment_id = ? AND e.user_id = ?";

    $stmt = $db->prepare($sql);
    $stmt->execute([$enrollment_id, $user['id']]);

    if ($stmt->rowCount() > 0) {
        $payment = $stmt->fetch(PDO::FETCH_ASSOC);
        echo json_encode([
            'status' => 'success',
            'data' => $payment
        ]);
    } else {
        http_response_code(404);
        echo json_encode(['status' => 'error', 'message' => 'Payment not found']);
    }
}

function createPayment()
{
    global $db, $user;

    // Handle file upload
    if (!isset($_FILES['slip']) || $_FILES['slip']['error'] !== UPLOAD_ERR_OK) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Payment slip required']);
        return;
    }

    $enrollment_id = $_POST['enrollment_id'];
    $amount = $_POST['amount'];
    $payment_method = $_POST['payment_method'];

    // Verify enrollment belongs to user
    $checkSql = "SELECT e.id, c.price 
                FROM enrollments e
                JOIN courses c ON e.course_id = c.id
                WHERE e.id = ? AND e.user_id = ?";
    $checkStmt = $db->prepare($checkSql);
    $checkStmt->execute([$enrollment_id, $user['id']]);

    if ($checkStmt->rowCount() == 0) {
        http_response_code(403);
        echo json_encode(['status' => 'error', 'message' => 'Unauthorized']);
        return;
    }

    $enrollment = $checkStmt->fetch(PDO::FETCH_ASSOC);

    // Verify amount
    if ($amount != $enrollment['price']) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Invalid payment amount']);
        return;
    }

    // Upload slip
    $target_dir = "../uploads/slips/";
    if (!file_exists($target_dir)) {
        mkdir($target_dir, 0777, true);
    }

    $extension = pathinfo($_FILES["slip"]["name"], PATHINFO_EXTENSION);
    $filename = 'slip_' . time() . '_' . $user['id'] . '.' . $extension;
    $target_file = $target_dir . $filename;

    if (move_uploaded_file($_FILES["slip"]["tmp_name"], $target_file)) {
        $slip_url = 'uploads/slips/' . $filename;

        // Create payment record
        $sql = "INSERT INTO payments (enrollment_id, payment_method, amount, slip_url, status, created_at)
                VALUES (?, ?, ?, ?, 'pending', NOW())";
        $stmt = $db->prepare($sql);
        $stmt->execute([$enrollment_id, $payment_method, $amount, $slip_url]);

        // Update enrollment payment status
        $updateSql = "UPDATE enrollments SET payment_status = 'pending' WHERE id = ?";
        $updateStmt = $db->prepare($updateSql);
        $updateStmt->execute([$enrollment_id]);

        // Create notification for staff
        createStaffNotification($enrollment_id);

        echo json_encode([
            'status' => 'success',
            'message' => 'Payment submitted successfully. Waiting for verification.'
        ]);
    } else {
        http_response_code(500);
        echo json_encode(['status' => 'error', 'message' => 'Failed to upload slip']);
    }
}

function createStaffNotification($enrollment_id)
{
    global $db;

    // Get staff users
    $staffSql = "SELECT id FROM users WHERE role IN ('staff', 'super_admin')";
    $staffStmt = $db->prepare($staffSql);
    $staffStmt->execute();
    $staff = $staffStmt->fetchAll(PDO::FETCH_ASSOC);

    // Get enrollment details
    $enrollSql = "SELECT e.*, u.first_name, u.last_name, c.title_th
                 FROM enrollments e
                 JOIN users u ON e.user_id = u.id
                 JOIN courses c ON e.course_id = c.id
                 WHERE e.id = ?";
    $enrollStmt = $db->prepare($enrollSql);
    $enrollStmt->execute([$enrollment_id]);
    $enroll = $enrollStmt->fetch(PDO::FETCH_ASSOC);

    // Create notifications
    $notifySql = "INSERT INTO notifications (user_id, title, message, type, link)
                  VALUES (?, ?, ?, 'info', ?)";
    $notifyStmt = $db->prepare($notifySql);

    $title = "มีการชำระเงินใหม่";
    $message = "ผู้เรียน {$enroll['first_name']} {$enroll['last_name']} ชำระเงินค่าหลักสูตร {$enroll['title_th']}";
    $link = "/admin/payments?enrollment_id={$enrollment_id}";

    foreach ($staff as $s) {
        $notifyStmt->execute([$s['id'], $title, $message, $link]);
    }
}

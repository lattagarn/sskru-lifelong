<?php
// backend/api/check-email.php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Max-Age: 3600");

require_once __DIR__ . '/../config/database.php';

$database = new Database();
$db = $database->getConnection();

// รับ email จาก query parameter
$email = isset($_GET['email']) ? $_GET['email'] : '';

if (empty($email)) {
    echo json_encode([
        'exists' => false,
        'message' => 'No email provided'
    ]);
    exit;
}

// ตรวจสอบว่า email มีอยู่ในระบบหรือไม่
$query = "SELECT id FROM users WHERE email = :email";
$stmt = $db->prepare($query);
$stmt->bindParam(':email', $email);
$stmt->execute();

$exists = $stmt->rowCount() > 0;

echo json_encode([
    'exists' => $exists
]);

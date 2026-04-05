<?php
// backend/api/update-profile.php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// เพิ่ม debug
error_log("===== update-profile.php called =====");
error_log("Method: " . $_SERVER['REQUEST_METHOD']);
error_log("Headers: " . print_r(getallheaders(), true));

$input = file_get_contents('php://input');
error_log("Input: " . $input);

require_once __DIR__ . '/../config/database.php';

// ดึง token จาก header
$headers = getallheaders();
$auth_header = $headers['Authorization'] ?? '';

if (empty($auth_header)) {
    error_log("No authorization header");
    http_response_code(401);
    echo json_encode([
        'status' => 'error',
        'message' => 'กรุณาเข้าสู่ระบบ'
    ]);
    exit;
}

$token = str_replace('Bearer ', '', $auth_header);
error_log("Token: " . $token);

$token_parts = explode('.', $token);
if (count($token_parts) != 3) {
    error_log("Invalid token format");
    http_response_code(401);
    echo json_encode([
        'status' => 'error',
        'message' => 'Token ไม่ถูกต้อง'
    ]);
    exit;
}

$payload = json_decode(base64_decode($token_parts[1]), true);
error_log("Payload: " . print_r($payload, true));

$userId = $payload['id'] ?? 0;

if (!$userId) {
    error_log("No user ID in token");
    http_response_code(401);
    echo json_encode([
        'status' => 'error',
        'message' => 'ไม่พบข้อมูลผู้ใช้'
    ]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);
error_log("Decoded data: " . print_r($data, true));

$database = new Database();
$db = $database->getConnection();

// อัปเดตข้อมูลในตาราง users
$query = "UPDATE users SET 
            first_name = :first_name,
            last_name = :last_name,
            phone = :phone
          WHERE id = :id";

$stmt = $db->prepare($query);
$stmt->bindParam(':first_name', $data['first_name']);
$stmt->bindParam(':last_name', $data['last_name']);
$stmt->bindParam(':phone', $data['phone']);
$stmt->bindParam(':id', $userId);

if ($stmt->execute()) {
    error_log("Update successful for user ID: " . $userId);
    echo json_encode([
        'status' => 'success',
        'message' => 'อัปเดตโปรไฟล์สำเร็จ'
    ]);
} else {
    error_log("Update failed: " . print_r($stmt->errorInfo(), true));
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'ไม่สามารถอัปเดตโปรไฟล์ได้'
    ]);
}

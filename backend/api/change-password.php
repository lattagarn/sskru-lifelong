<?php
// backend/api/change-password.php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

require_once __DIR__ . '/../config/database.php';

// ดึง token จาก header
$headers = getallheaders();
$auth_header = $headers['Authorization'] ?? '';

if (empty($auth_header)) {
    http_response_code(401);
    echo json_encode([
        'status' => 'error',
        'message' => 'กรุณาเข้าสู่ระบบ'
    ]);
    exit;
}

$token = str_replace('Bearer ', '', $auth_header);
$token_parts = explode('.', $token);
if (count($token_parts) != 3) {
    http_response_code(401);
    echo json_encode([
        'status' => 'error',
        'message' => 'Token ไม่ถูกต้อง'
    ]);
    exit;
}

$payload = json_decode(base64_decode($token_parts[1]), true);
$userId = $payload['id'] ?? 0;

if (!$userId) {
    http_response_code(401);
    echo json_encode([
        'status' => 'error',
        'message' => 'ไม่พบข้อมูลผู้ใช้'
    ]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);

// ตรวจสอบข้อมูลที่ส่งมา
if (!isset($data['current_password']) || !isset($data['new_password'])) {
    http_response_code(400);
    echo json_encode([
        'status' => 'error',
        'message' => 'กรุณากรอกข้อมูลให้ครบถ้วน'
    ]);
    exit;
}

$database = new Database();
$db = $database->getConnection();

// ดึงข้อมูลรหัสผ่านปัจจุบัน
$query = "SELECT password FROM users WHERE id = :id";
$stmt = $db->prepare($query);
$stmt->bindParam(':id', $userId);
$stmt->execute();

if ($stmt->rowCount() === 0) {
    http_response_code(404);
    echo json_encode([
        'status' => 'error',
        'message' => 'ไม่พบผู้ใช้'
    ]);
    exit;
}

$user = $stmt->fetch(PDO::FETCH_ASSOC);

// ตรวจสอบรหัสผ่านปัจจุบัน
if (!password_verify($data['current_password'], $user['password'])) {
    http_response_code(401);
    echo json_encode([
        'status' => 'error',
        'message' => 'รหัสผ่านปัจจุบันไม่ถูกต้อง'
    ]);
    exit;
}

// ตรวจสอบว่ารหัสผ่านใหม่ไม่ซ้ำกับรหัสผ่านเดิม
if ($data['current_password'] === $data['new_password']) {
    http_response_code(400);
    echo json_encode([
        'status' => 'error',
        'message' => 'รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสผ่านปัจจุบัน'
    ]);
    exit;
}

// เข้ารหัสรหัสผ่านใหม่
$hashedPassword = password_hash($data['new_password'], PASSWORD_DEFAULT);

// อัปเดตรหัสผ่าน
$updateQuery = "UPDATE users SET password = :password WHERE id = :id";
$updateStmt = $db->prepare($updateQuery);
$updateStmt->bindParam(':password', $hashedPassword);
$updateStmt->bindParam(':id', $userId);

if ($updateStmt->execute()) {
    echo json_encode([
        'status' => 'success',
        'message' => 'เปลี่ยนรหัสผ่านสำเร็จ'
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'ไม่สามารถเปลี่ยนรหัสผ่านได้ กรุณาลองอีกครั้ง'
    ]);
}

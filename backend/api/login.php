<?php
// backend/api/login.php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/jwt.php';

$database = new Database();
$db = $database->getConnection();

// รับข้อมูลจาก request
$data = json_decode(file_get_contents("php://input"), true);

// ตรวจสอบว่ามีข้อมูลครบหรือไม่
if (!isset($data['email']) || !isset($data['password'])) {
    http_response_code(400);
    echo json_encode([
        'status' => 'error',
        'message' => 'กรุณากรอกอีเมลและรหัสผ่าน'
    ]);
    exit;
}

// ค้นหาผู้ใช้จากอีเมล
$query = "SELECT id, username, email, password, first_name, last_name, role, status 
          FROM users 
          WHERE email = :email OR username = :email";
$stmt = $db->prepare($query);
$stmt->bindParam(':email', $data['email']);
$stmt->execute();

if ($stmt->rowCount() === 0) {
    http_response_code(401);
    echo json_encode([
        'status' => 'error',
        'message' => 'อีเมลหรือรหัสผ่านไม่ถูกต้อง'
    ]);
    exit;
}

$user = $stmt->fetch(PDO::FETCH_ASSOC);

// ตรวจสอบสถานะผู้ใช้
if ($user['status'] !== 'active') {
    http_response_code(403);
    echo json_encode([
        'status' => 'error',
        'message' => 'บัญชีนี้ถูกระงับการใช้งาน กรุณาติดต่อผู้ดูแลระบบ'
    ]);
    exit;
}

// ตรวจสอบรหัสผ่าน
if (!password_verify($data['password'], $user['password'])) {
    http_response_code(401);
    echo json_encode([
        'status' => 'error',
        'message' => 'อีเมลหรือรหัสผ่านไม่ถูกต้อง'
    ]);
    exit;
}

// อัปเดต last_login
$updateQuery = "UPDATE users SET last_login = NOW() WHERE id = :id";
$updateStmt = $db->prepare($updateQuery);
$updateStmt->bindParam(':id', $user['id']);
$updateStmt->execute();

// สร้าง JWT token
$payload = [
    'id' => $user['id'],
    'username' => $user['username'],
    'email' => $user['email'],
    'first_name' => $user['first_name'],
    'last_name' => $user['last_name'],
    'role' => $user['role'],
    'exp' => time() + (60 * 60 * 24) // 24 ชั่วโมง
];

$token = JWT::encode($payload);

// ส่งข้อมูลกลับไป
echo json_encode([
    'status' => 'success',
    'message' => 'เข้าสู่ระบบสำเร็จ',
    'token' => $token,
    'user' => [
        'id' => $user['id'],
        'username' => $user['username'],
        'email' => $user['email'],
        'first_name' => $user['first_name'],
        'last_name' => $user['last_name'],
        'role' => $user['role']
    ]
]);

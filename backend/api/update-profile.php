<?php
// backend/api/update-profile.php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// เปิด error reporting
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Log การเรียกใช้งาน
error_log("===== update-profile.php called =====");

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

// รับข้อมูลจาก request
$input = file_get_contents('php://input');
$data = json_decode($input, true);

// ลบ endpoint ออกจาก data ที่จะอัปเดต
unset($data['endpoint']);

// สร้างส่วนของ SQL แบบไดนามิกตามฟิลด์ที่มีการส่งมา
$updateFields = [];
$params = [];

foreach ($data as $field => $value) {
    // ตรวจสอบว่าฟิลด์มีอยู่ในตาราง users หรือไม่
    $allowedFields = [
        'first_name',
        'last_name',
        'first_name_en',
        'last_name_en',
        'phone',
        'citizen_id',
        'birthdate',
        'gender',
        'address'
    ];

    if (in_array($field, $allowedFields) && $value !== null && $value !== '') {
        $updateFields[] = "`$field` = :$field";
        $params[":$field"] = $value;
    }
}

// ถ้าไม่มีฟิลด์ที่ต้องการอัปเดต
if (empty($updateFields)) {
    echo json_encode([
        'status' => 'success',
        'message' => 'ไม่มีข้อมูลที่ต้องการอัปเดต',
        'data' => ['id' => $userId]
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

// สร้างคำสั่ง SQL แบบไดนามิก
$query = "UPDATE users SET " . implode(', ', $updateFields) . " WHERE id = :id";
$params[':id'] = $userId;

error_log("Dynamic query: " . $query);
error_log("Params: " . print_r($params, true));

$stmt = $db->prepare($query);

// Bind parameters
foreach ($params as $key => &$value) {
    $stmt->bindParam($key, $value);
}

if ($stmt->execute()) {
    error_log("Update successful for user ID: " . $userId);

    // ดึงข้อมูลล่าสุด
    $selectQuery = "SELECT * FROM users WHERE id = :id";
    $selectStmt = $db->prepare($selectQuery);
    $selectStmt->bindParam(':id', $userId);
    $selectStmt->execute();
    $updatedUser = $selectStmt->fetch(PDO::FETCH_ASSOC);

    echo json_encode([
        'status' => 'success',
        'message' => 'อัปเดตโปรไฟล์สำเร็จ',
        'data' => $updatedUser
    ]);
} else {
    $error = $stmt->errorInfo();
    error_log("Update failed: " . print_r($error, true));
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'ไม่สามารถอัปเดตโปรไฟล์ได้: ' . $error[2]
    ]);
}

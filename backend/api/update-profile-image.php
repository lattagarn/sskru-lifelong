<?php
// CORS HEADERS
header("Access-Control-Allow-Origin: https://www.lifelong.sskru.ac.th");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Access-Control-Allow-Credentials: true");

// HANDLE PREFLIGHT
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

header("Content-Type: application/json; charset=UTF-8");

// backend/api/update-profile-image.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Access-Control-Max-Age: 3600");
header("Content-Type: application/json; charset=UTF-8");

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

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

// ดึงข้อมูลรูปภาพเดิมก่อน
$database = new Database();
$db = $database->getConnection();

$oldImageQuery = "SELECT profile_image FROM users WHERE id = :id";
$oldImageStmt = $db->prepare($oldImageQuery);
$oldImageStmt->bindParam(':id', $userId);
$oldImageStmt->execute();
$oldImage = $oldImageStmt->fetch(PDO::FETCH_ASSOC);

// ตรวจสอบว่ามีไฟล์อัปโหลดหรือไม่
if (!isset($_FILES['profile_image']) || $_FILES['profile_image']['error'] !== UPLOAD_ERR_OK) {
    http_response_code(400);
    echo json_encode([
        'status' => 'error',
        'message' => 'กรุณาเลือกรูปภาพ'
    ]);
    exit;
}

$file = $_FILES['profile_image'];
$fileName = $file['name'];
$fileTmp = $file['tmp_name'];
$fileSize = $file['size'];

// ตรวจสอบขนาดไฟล์ (ไม่เกิน 2MB)
if ($fileSize > 2 * 1024 * 1024) {
    http_response_code(400);
    echo json_encode([
        'status' => 'error',
        'message' => 'รูปภาพต้องมีขนาดไม่เกิน 2MB'
    ]);
    exit;
}

// ตรวจสอบประเภทไฟล์
$allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
$fileType = mime_content_type($fileTmp);

if (!in_array($fileType, $allowedTypes)) {
    http_response_code(400);
    echo json_encode([
        'status' => 'error',
        'message' => 'รองรับเฉพาะไฟล์รูปภาพ (JPEG, PNG, GIF)'
    ]);
    exit;
}

// สร้างโฟลเดอร์ uploads ถ้ายังไม่มี
$uploadDir = __DIR__ . '/../uploads/profiles/';
if (!file_exists($uploadDir)) {
    mkdir($uploadDir, 0777, true);
}

// สร้างชื่อไฟล์ใหม่
$extension = pathinfo($fileName, PATHINFO_EXTENSION);
$newFileName = 'profile_' . $userId . '_' . time() . '.' . $extension;
$uploadPath = $uploadDir . $newFileName;

// ย้ายไฟล์ไปยังโฟลเดอร์ uploads
if (move_uploaded_file($fileTmp, $uploadPath)) {
    // ลบรูปภาพเดิม (ถ้ามี)
    if (!empty($oldImage['profile_image'])) {
        $oldFilePath = __DIR__ . '/../' . $oldImage['profile_image'];
        if (file_exists($oldFilePath)) {
            unlink($oldFilePath); // ลบไฟล์เก่า
        }
    }

    $imageUrl = 'uploads/profiles/' . $newFileName;

    // อัปเดตฐานข้อมูล
    $query = "UPDATE users SET profile_image = :image WHERE id = :id";
    $stmt = $db->prepare($query);
    $stmt->bindParam(':image', $imageUrl);
    $stmt->bindParam(':id', $userId);

    if ($stmt->execute()) {
        echo json_encode([
            'status' => 'success',
            'message' => 'อัปโหลดรูปภาพสำเร็จ',
            'image_url' => $imageUrl
        ]);
    } else {
        // ถ้าอัปเดตฐานข้อมูลไม่สำเร็จ ให้ลบไฟล์ใหม่ที่เพิ่งอัปโหลด
        if (file_exists($uploadPath)) {
            unlink($uploadPath);
        }
        http_response_code(500);
        echo json_encode([
            'status' => 'error',
            'message' => 'ไม่สามารถอัปเดตฐานข้อมูลได้'
        ]);
    }
} else {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'ไม่สามารถอัปโหลดรูปภาพได้'
    ]);
}

<?php
// backend/api/register.php

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");

require_once __DIR__ . '/../config/database.php';

$database = new Database();
$db = $database->getConnection();

$data = json_decode(file_get_contents("php://input"), true);

// ตรวจสอบข้อมูลจำเป็น
if (
    empty($data['email']) ||
    empty($data['password']) ||
    empty($data['first_name']) ||
    empty($data['last_name'])
) {
    http_response_code(400);
    echo json_encode([
        'status' => 'error',
        'message' => 'กรุณากรอก email, password, first_name, last_name'
    ]);
    exit;
}

/* =========================
   กำหนดค่า default กัน NULL
========================= */

$email = trim($data['email']);
$password = $data['password'];
$first_name = $data['first_name'];
$last_name = $data['last_name'];

$first_name_en = $data['first_name_en'] ?? '';
$last_name_en = $data['last_name_en'] ?? '';
$phone = $data['phone'] ?? '';
$citizen_id = $data['citizen_id'] ?? '';
$birthdate = $data['birthdate'] ?? null;
$gender = $data['gender'] ?? '';
$address = $data['address'] ?? '';

$role = $data['role'] ?? 'learner';
$status = $data['status'] ?? 'active';

/* =========================
   ตรวจสอบ email format
========================= */

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode([
        'status' => 'error',
        'message' => 'รูปแบบอีเมลไม่ถูกต้อง'
    ]);
    exit;
}

/* =========================
   ตรวจสอบ email ซ้ำ
========================= */

$checkQuery = "SELECT id FROM users WHERE email = :email";
$checkStmt = $db->prepare($checkQuery);
$checkStmt->bindParam(':email', $email);
$checkStmt->execute();

if ($checkStmt->rowCount() > 0) {
    http_response_code(409);
    echo json_encode([
        'status' => 'error',
        'message' => 'อีเมลนี้ถูกใช้งานแล้ว'
    ]);
    exit;
}

/* =========================
   สร้าง username
========================= */

if (!empty($data['username'])) {
    $username = $data['username'];
} else {
    $username = explode('@', $email)[0];
}

$baseUsername = $username;
$counter = 1;

while (true) {

    $checkUser = $db->prepare("SELECT id FROM users WHERE username = :username");
    $checkUser->execute([':username' => $username]);

    if ($checkUser->rowCount() == 0) {
        break;
    }

    $username = $baseUsername . $counter;
    $counter++;
}

/* =========================
   เข้ารหัส password
========================= */

$hashedPassword = password_hash($password, PASSWORD_DEFAULT);

/* =========================
   INSERT USER
========================= */

$query = "INSERT INTO users (
    username,
    password,
    email,
    first_name,
    last_name,
    first_name_en,
    last_name_en,
    phone,
    citizen_id,
    birthdate,
    gender,
    address,
    role,
    status,
    created_at
) VALUES (
    :username,
    :password,
    :email,
    :first_name,
    :last_name,
    :first_name_en,
    :last_name_en,
    :phone,
    :citizen_id,
    :birthdate,
    :gender,
    :address,
    :role,
    :status,
    NOW()
)";

$stmt = $db->prepare($query);

$stmt->bindParam(':username', $username);
$stmt->bindParam(':password', $hashedPassword);
$stmt->bindParam(':email', $email);
$stmt->bindParam(':first_name', $first_name);
$stmt->bindParam(':last_name', $last_name);
$stmt->bindParam(':first_name_en', $first_name_en);
$stmt->bindParam(':last_name_en', $last_name_en);
$stmt->bindParam(':phone', $phone);
$stmt->bindParam(':citizen_id', $citizen_id);
$stmt->bindParam(':birthdate', $birthdate);
$stmt->bindParam(':gender', $gender);
$stmt->bindParam(':address', $address);
$stmt->bindParam(':role', $role);
$stmt->bindParam(':status', $status);

/* =========================
   Execute
========================= */

try {

    if ($stmt->execute()) {

        $userId = $db->lastInsertId();

        echo json_encode([
            'status' => 'success',
            'message' => 'สมัครสมาชิกสำเร็จ',
            'user_id' => $userId,
            'username' => $username
        ]);
    } else {

        http_response_code(500);

        echo json_encode([
            'status' => 'error',
            'message' => 'ไม่สามารถสมัครสมาชิกได้'
        ]);
    }
} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        'status' => 'error',
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}

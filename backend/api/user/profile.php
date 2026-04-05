<?php
// backend/api/user/profile.php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// เปิด error reporting
error_reporting(E_ALL);
ini_set('display_errors', 1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';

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

// ตรวจสอบ JWT token
$headers = getallheaders();
$auth_header = $headers['Authorization'] ?? '';

if (empty($auth_header)) {
    http_response_code(401);
    echo json_encode([
        'status' => 'error',
        'message' => 'No authorization header'
    ]);
    exit;
}

$token = str_replace('Bearer ', '', $auth_header);
$token_parts = explode('.', $token);

if (count($token_parts) != 3) {
    http_response_code(401);
    echo json_encode([
        'status' => 'error',
        'message' => 'Invalid token format'
    ]);
    exit;
}

$payload = json_decode(base64_decode($token_parts[1]), true);
$userId = $payload['id'] ?? 0;

if (!$userId) {
    http_response_code(401);
    echo json_encode([
        'status' => 'error',
        'message' => 'Invalid token payload'
    ]);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        getProfile($userId, $db);
        break;
    case 'POST':
    case 'PUT':
        updateProfile($userId, $db);
        break;
    default:
        http_response_code(405);
        echo json_encode([
            'status' => 'error',
            'message' => 'Method not allowed'
        ]);
}

function getProfile($userId, $db)
{
    try {
        // ดึงข้อมูลผู้ใช้ทั้งหมดจากตาราง users
        $query = "SELECT 
                    id, 
                    username, 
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
                    profile_image, 
                    role, 
                    status,
                    created_at, 
                    last_login 
                  FROM users 
                  WHERE id = :id";

        $stmt = $db->prepare($query);
        $stmt->bindParam(':id', $userId);
        $stmt->execute();

        if ($stmt->rowCount() > 0) {
            $user = $stmt->fetch(PDO::FETCH_ASSOC);

            // จัดรูปแบบวันที่
            if ($user['birthdate']) {
                $user['birthdate'] = date('Y-m-d', strtotime($user['birthdate']));
            }

            // ดึงสถิติการลงทะเบียน
            $statsQuery = "SELECT 
                            COUNT(CASE WHEN status = 'approved' THEN 1 END) as enrolled,
                            COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed,
                            COALESCE(AVG(progress_percent), 0) as avg_progress
                           FROM enrollments 
                           WHERE user_id = :user_id";
            $statsStmt = $db->prepare($statsQuery);
            $statsStmt->bindParam(':user_id', $userId);
            $statsStmt->execute();
            $stats = $statsStmt->fetch(PDO::FETCH_ASSOC);

            $user['stats'] = $stats;

            echo json_encode([
                'status' => 'success',
                'data' => $user
            ], JSON_UNESCAPED_UNICODE);
        } else {
            http_response_code(404);
            echo json_encode([
                'status' => 'error',
                'message' => 'User not found'
            ]);
        }
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode([
            'status' => 'error',
            'message' => 'Database error: ' . $e->getMessage()
        ]);
    }
}

function updateProfile($userId, $db)
{
    try {
        // รับข้อมูลจาก request
        $input = file_get_contents('php://input');
        $data = json_decode($input, true);

        // ลบ endpoint ออกจาก data
        unset($data['endpoint']);

        // ฟิลด์ที่อนุญาตให้อัปเดต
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

        // สร้างส่วนของ SQL แบบไดนามิก
        $updateFields = [];
        $params = [':id' => $userId];

        foreach ($allowedFields as $field) {
            if (isset($data[$field])) {
                // ตรวจสอบค่าว่าง
                $value = $data[$field];
                if ($value !== null && $value !== '') {
                    $updateFields[] = "`$field` = :$field";
                    $params[":$field"] = $value;
                } else {
                    // ถ้าค่าว่าง ให้ set เป็น NULL
                    $updateFields[] = "`$field` = NULL";
                }
            }
        }

        // ถ้าไม่มีฟิลด์ที่ต้องการอัปเดต
        if (empty($updateFields)) {
            // ดึงข้อมูลปัจจุบันกลับไป
            $selectQuery = "SELECT 
                            id, 
                            username, 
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
                            profile_image, 
                            role, 
                            status,
                            created_at, 
                            last_login 
                          FROM users 
                          WHERE id = :id";
            $selectStmt = $db->prepare($selectQuery);
            $selectStmt->bindParam(':id', $userId);
            $selectStmt->execute();
            $currentUser = $selectStmt->fetch(PDO::FETCH_ASSOC);

            echo json_encode([
                'status' => 'success',
                'message' => 'No changes made',
                'data' => $currentUser
            ], JSON_UNESCAPED_UNICODE);
            return;
        }

        // สร้างคำสั่ง SQL
        $query = "UPDATE users SET " . implode(', ', $updateFields) . " WHERE id = :id";

        $stmt = $db->prepare($query);

        // Bind parameters
        foreach ($params as $key => &$value) {
            if ($key !== ':id') {
                $stmt->bindParam($key, $value);
            }
        }
        $stmt->bindParam(':id', $userId);

        if ($stmt->execute()) {
            // ดึงข้อมูลล่าสุดหลังจากอัปเดต
            $selectQuery = "SELECT 
                            id, 
                            username, 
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
                            profile_image, 
                            role, 
                            status,
                            created_at, 
                            last_login 
                          FROM users 
                          WHERE id = :id";
            $selectStmt = $db->prepare($selectQuery);
            $selectStmt->bindParam(':id', $userId);
            $selectStmt->execute();
            $updatedUser = $selectStmt->fetch(PDO::FETCH_ASSOC);

            // จัดรูปแบบวันที่
            if ($updatedUser['birthdate']) {
                $updatedUser['birthdate'] = date('Y-m-d', strtotime($updatedUser['birthdate']));
            }

            echo json_encode([
                'status' => 'success',
                'message' => 'อัปเดตโปรไฟล์สำเร็จ',
                'data' => $updatedUser
            ], JSON_UNESCAPED_UNICODE);
        } else {
            http_response_code(500);
            echo json_encode([
                'status' => 'error',
                'message' => 'ไม่สามารถอัปเดตโปรไฟล์ได้'
            ]);
        }
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode([
            'status' => 'error',
            'message' => 'Database error: ' . $e->getMessage()
        ]);
    }
}

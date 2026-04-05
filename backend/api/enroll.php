<?php
// backend/api/enroll.php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// เปิด error reporting
error_reporting(E_ALL);
ini_set('display_errors', 1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';

// ตรวจสอบ JWT token
$user = AuthMiddleware::authenticate();

if (!$user) {
    http_response_code(401);
    echo json_encode([
        'status' => 'error',
        'message' => 'กรุณาเข้าสู่ระบบ'
    ]);
    exit;
}

$userId = $user['id'];

// รับข้อมูลจาก request
$input = file_get_contents('php://input');
$data = json_decode($input, true);

// ตรวจสอบว่ามี course_id หรือไม่
if (!isset($data['course_id'])) {
    http_response_code(400);
    echo json_encode([
        'status' => 'error',
        'message' => 'กรุณาระบุหลักสูตรที่ต้องการลงทะเบียน'
    ]);
    exit;
}

$courseId = (int)$data['course_id'];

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

try {
    // ตรวจสอบว่าหลักสูตรมีอยู่จริงและเปิดรับสมัครหรือไม่
    $checkCourseQuery = "SELECT id, price, status, start_date, end_date FROM courses WHERE id = :course_id AND status = 'published'";
    $checkCourseStmt = $db->prepare($checkCourseQuery);
    $checkCourseStmt->bindParam(':course_id', $courseId);
    $checkCourseStmt->execute();

    if ($checkCourseStmt->rowCount() === 0) {
        http_response_code(404);
        echo json_encode([
            'status' => 'error',
            'message' => 'ไม่พบหลักสูตรหรือหลักสูตรปิดรับสมัครแล้ว'
        ]);
        exit;
    }

    $course = $checkCourseStmt->fetch(PDO::FETCH_ASSOC);

    // ตรวจสอบวันรับสมัคร
    $today = date('Y-m-d');
    if ($course['start_date'] && $course['start_date'] > $today) {
        http_response_code(400);
        echo json_encode([
            'status' => 'error',
            'message' => 'หลักสูตรยังไม่เปิดรับสมัคร'
        ]);
        exit;
    }

    if ($course['end_date'] && $course['end_date'] < $today) {
        http_response_code(400);
        echo json_encode([
            'status' => 'error',
            'message' => 'หลักสูตรปิดรับสมัครแล้ว'
        ]);
        exit;
    }

    // ตรวจสอบว่าลงทะเบียนซ้ำหรือไม่
    $checkEnrollQuery = "SELECT id FROM enrollments WHERE user_id = :user_id AND course_id = :course_id";
    $checkEnrollStmt = $db->prepare($checkEnrollQuery);
    $checkEnrollStmt->bindParam(':user_id', $userId);
    $checkEnrollStmt->bindParam(':course_id', $courseId);
    $checkEnrollStmt->execute();

    if ($checkEnrollStmt->rowCount() > 0) {
        http_response_code(409);
        echo json_encode([
            'status' => 'error',
            'message' => 'คุณลงทะเบียนหลักสูตรนี้แล้ว'
        ]);
        exit;
    }

    // กำหนดสถานะการลงทะเบียนตามราคา
    $status = ($course['price'] > 0) ? 'pending' : 'approved';
    $payment_status = ($course['price'] > 0) ? 'pending' : 'paid';

    // บันทึกการลงทะเบียน
    $enrollQuery = "INSERT INTO enrollments 
                    (user_id, course_id, status, payment_status, enrollment_date, progress_percent) 
                    VALUES 
                    (:user_id, :course_id, :status, :payment_status, NOW(), 0)";

    $enrollStmt = $db->prepare($enrollQuery);
    $enrollStmt->bindParam(':user_id', $userId);
    $enrollStmt->bindParam(':course_id', $courseId);
    $enrollStmt->bindParam(':status', $status);
    $enrollStmt->bindParam(':payment_status', $payment_status);

    if ($enrollStmt->execute()) {
        $enrollmentId = $db->lastInsertId();

        // อัปเดตจำนวนผู้เรียนในหลักสูตร
        $updateCountQuery = "UPDATE courses SET enrolled_count = enrolled_count + 1 WHERE id = :course_id";
        $updateCountStmt = $db->prepare($updateCountQuery);
        $updateCountStmt->bindParam(':course_id', $courseId);
        $updateCountStmt->execute();

        // ถ้าเป็นหลักสูตรฟรี ให้สร้างความคืบหน้าบทเรียนเริ่มต้น
        if ($course['price'] == 0) {
            createInitialProgress($db, $enrollmentId, $courseId);
        }

        echo json_encode([
            'status' => 'success',
            'message' => 'ลงทะเบียนเรียนสำเร็จ',
            'data' => [
                'enrollment_id' => $enrollmentId,
                'requires_payment' => ($course['price'] > 0)
            ]
        ]);
    } else {
        http_response_code(500);
        echo json_encode([
            'status' => 'error',
            'message' => 'ไม่สามารถลงทะเบียนได้ กรุณาลองอีกครั้ง'
        ]);
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}

// ฟังก์ชันสร้างความคืบหน้าบทเรียนเริ่มต้น
function createInitialProgress($db, $enrollmentId, $courseId)
{
    try {
        // ดึงบทเรียนทั้งหมดของหลักสูตร
        $lessonsQuery = "SELECT id FROM lessons WHERE course_id = :course_id AND status = 'active'";
        $lessonsStmt = $db->prepare($lessonsQuery);
        $lessonsStmt->bindParam(':course_id', $courseId);
        $lessonsStmt->execute();
        $lessons = $lessonsStmt->fetchAll(PDO::FETCH_ASSOC);

        // สร้าง record ความคืบหน้าสำหรับแต่ละบทเรียน
        $progressQuery = "INSERT INTO lesson_progress (enrollment_id, lesson_id, completed, watched_duration, last_watched) 
                          VALUES (:enrollment_id, :lesson_id, 0, 0, NOW())";
        $progressStmt = $db->prepare($progressQuery);

        foreach ($lessons as $lesson) {
            $progressStmt->bindParam(':enrollment_id', $enrollmentId);
            $progressStmt->bindParam(':lesson_id', $lesson['id']);
            $progressStmt->execute();
        }
    } catch (Exception $e) {
        // ถ้ามี error ให้ log ไว้ แต่ไม่ต้องแจ้งผู้ใช้
        error_log("Error creating initial progress: " . $e->getMessage());
    }
}

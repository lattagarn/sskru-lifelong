<?php
// backend/api/user/my-courses.php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// เปิด error reporting
error_reporting(E_ALL);
ini_set('display_errors', 1);

// แก้ไข path ให้ถูกต้อง - ขึ้นไป 2 ระดับ
require_once dirname(dirname(__DIR__)) . '/config/database.php';
require_once dirname(dirname(__DIR__)) . '/middleware/auth.php';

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

try {
    // ดึงข้อมูลหลักสูตรที่ผู้ใช้ลงทะเบียนทั้งหมด
    $query = "SELECT 
                c.id, 
                c.code,
                c.title_th, 
                c.description,
                c.thumbnail, 
                c.duration_hours,
                c.credit,
                c.course_type,
                c.level,
                c.learning_format,
                c.instructor,
                e.id as enrollment_id,
                e.progress_percent, 
                e.status, 
                e.enrollment_date,
                e.payment_status,
                (SELECT COUNT(*) FROM lessons WHERE course_id = c.id) as total_lessons,
                (SELECT COUNT(*) FROM lesson_progress lp 
                 WHERE lp.enrollment_id = e.id AND lp.completed = 1) as completed_lessons
              FROM enrollments e
              JOIN courses c ON e.course_id = c.id
              WHERE e.user_id = :user_id AND e.status IN ('approved', 'in_progress', 'completed')
              ORDER BY e.enrollment_date DESC";

    $stmt = $db->prepare($query);
    $stmt->bindParam(':user_id', $userId);
    $stmt->execute();
    $courses = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // คำนวณความคืบหน้าเป็นเปอร์เซ็นต์และจัดรูปแบบข้อมูล
    $formattedCourses = [];
    foreach ($courses as $course) {
        $progress = 0;
        if ($course['total_lessons'] > 0) {
            $progress = round(($course['completed_lessons'] / $course['total_lessons']) * 100);
        }

        $status = $course['status'];
        if ($status === 'approved' && $progress > 0 && $progress < 100) {
            $status = 'in_progress';
        } elseif ($status === 'approved' && $progress == 0) {
            $status = 'approved';
        } elseif ($progress >= 100) {
            $status = 'completed';
        }

        $formattedCourses[] = [
            'id' => $course['id'],
            'enrollment_id' => $course['enrollment_id'],
            'code' => $course['code'],
            'title_th' => $course['title_th'],
            'description' => $course['description'],
            'thumbnail' => $course['thumbnail'],
            'duration_hours' => (int)$course['duration_hours'],
            'credit' => (int)$course['credit'],
            'course_type' => $course['course_type'],
            'level' => $course['level'],
            'learning_format' => $course['learning_format'],
            'instructor' => $course['instructor'],
            'enrollment_date' => $course['enrollment_date'],
            'progress_percent' => $progress,
            'status' => $status,
            'payment_status' => $course['payment_status'],
            'total_lessons' => (int)$course['total_lessons'],
            'completed_lessons' => (int)$course['completed_lessons']
        ];
    }

    echo json_encode([
        'status' => 'success',
        'data' => $formattedCourses,
        'count' => count($formattedCourses)
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}

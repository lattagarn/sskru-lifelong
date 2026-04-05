<?php
// backend/api/user/dashboard.php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// เปิด error reporting
error_reporting(E_ALL);
ini_set('display_errors', 1);

// ใช้ __DIR__ กับ path ที่ถูกต้อง
$base_path = dirname(dirname(__DIR__)); // ขึ้นไป 2 ระดับ: api/user -> api -> backend
require_once $base_path . '/config/database.php';
require_once $base_path . '/middleware/auth.php';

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
$user = AuthMiddleware::authenticate();

if (!$user) {
    http_response_code(401);
    echo json_encode([
        'status' => 'error',
        'message' => 'Unauthorized'
    ]);
    exit;
}

$userId = $user['id'];

try {
    // 1. ดึงสถิติผู้เรียน
    $statsQuery = "SELECT 
                    COUNT(DISTINCT CASE WHEN e.status IN ('approved', 'in_progress') THEN e.course_id END) as enrolled_courses,
                    COUNT(DISTINCT CASE WHEN e.status = 'completed' THEN e.course_id END) as completed_courses,
                    COALESCE(SUM(c.duration_hours), 0) as total_hours,
                    COUNT(DISTINCT cert.id) as certificates,
                    COALESCE(SUM(c.credit), 0) as total_credits
                   FROM users u
                   LEFT JOIN enrollments e ON u.id = e.user_id 
                   LEFT JOIN courses c ON e.course_id = c.id
                   LEFT JOIN certificates cert ON e.id = cert.enrollment_id
                   WHERE u.id = :user_id";

    $statsStmt = $db->prepare($statsQuery);
    $statsStmt->bindParam(':user_id', $userId);
    $statsStmt->execute();
    $stats = $statsStmt->fetch(PDO::FETCH_ASSOC);

    // 2. ดึงหลักสูตรล่าสุดที่กำลังเรียน
    $coursesQuery = "SELECT 
                        c.id, 
                        c.title_th, 
                        c.thumbnail, 
                        c.duration_hours,
                        e.progress_percent, 
                        e.status, 
                        e.enrollment_date,
                        (SELECT COUNT(*) FROM lessons WHERE course_id = c.id) as total_lessons,
                        (SELECT COUNT(*) FROM lesson_progress lp 
                         WHERE lp.enrollment_id = e.id AND lp.completed = 1) as completed_lessons
                    FROM enrollments e
                    JOIN courses c ON e.course_id = c.id
                    WHERE e.user_id = :user_id AND e.status IN ('approved', 'in_progress', 'completed')
                    ORDER BY e.enrollment_date DESC
                    LIMIT 5";

    $coursesStmt = $db->prepare($coursesQuery);
    $coursesStmt->bindParam(':user_id', $userId);
    $coursesStmt->execute();
    $recentCourses = $coursesStmt->fetchAll(PDO::FETCH_ASSOC);

    // คำนวณความคืบหน้าเป็นเปอร์เซ็นต์
    foreach ($recentCourses as &$course) {
        if ($course['total_lessons'] > 0) {
            $course['progress_percent'] = round(($course['completed_lessons'] / $course['total_lessons']) * 100);
        } else {
            $course['progress_percent'] = 0;
        }
    }

    // 3. ดึงใบประกาศล่าสุด
    $certificatesQuery = "SELECT 
                            cert.id, 
                            cert.certificate_number, 
                            cert.issue_date,
                            c.title_th as course_title,
                            c.code as course_code
                          FROM certificates cert
                          JOIN enrollments e ON cert.enrollment_id = e.id
                          JOIN courses c ON e.course_id = c.id
                          WHERE e.user_id = :user_id
                          ORDER BY cert.issue_date DESC
                          LIMIT 3";

    $certificatesStmt = $db->prepare($certificatesQuery);
    $certificatesStmt->bindParam(':user_id', $userId);
    $certificatesStmt->execute();
    $recentCertificates = $certificatesStmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'status' => 'success',
        'stats' => [
            'enrolledCourses' => (int)($stats['enrolled_courses'] ?? 0),
            'completedCourses' => (int)($stats['completed_courses'] ?? 0),
            'totalHours' => (int)($stats['total_hours'] ?? 0),
            'certificates' => (int)($stats['certificates'] ?? 0),
            'credits' => (int)($stats['total_credits'] ?? 0)
        ],
        'recentCourses' => $recentCourses,
        'recentCertificates' => $recentCertificates,
        'upcomingDeadlines' => []
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}

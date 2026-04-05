<?php
ini_set('display_errors', 1);
error_reporting(E_ALL);

echo "1<br>";

require_once dirname(dirname(__DIR__)) . '/config/database.php';
echo "2<br>";

require_once dirname(dirname(__DIR__)) . '/middleware/auth.php';
echo "3<br>";
// backend/api/admin/dashboard.php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Max-Age: 3600");

require_once dirname(dirname(__DIR__)) . '/config/database.php';
require_once dirname(dirname(__DIR__)) . '/middleware/auth.php';

$user = AuthMiddleware::requireRole('super_admin');

$database = new Database();
$db = $database->getConnection();

try {
    // 1. สถิติรวม
    $statsQuery = "SELECT 
        (SELECT COUNT(*) FROM users) as total_users,
        (SELECT COUNT(*) FROM courses) as total_courses,
        (SELECT COUNT(*) FROM enrollments) as total_enrollments,
        (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE status = 'verified') as total_revenue,
        (SELECT COUNT(*) FROM users WHERE status = 'active') as active_users,
        (SELECT COUNT(*) FROM enrollments WHERE status = 'completed') as completed_courses,
        (SELECT COUNT(*) FROM enrollments WHERE status = 'pending') as pending_enrollments,
        (SELECT COUNT(*) FROM courses WHERE status = 'published') as published_courses";

    $statsStmt = $db->prepare($statsQuery);
    $statsStmt->execute();
    $stats = $statsStmt->fetch(PDO::FETCH_ASSOC);

    // 2. แนวโน้มการลงทะเบียน (6 เดือนล่าสุด)
    $trendQuery = "SELECT 
        DATE_FORMAT(enrollment_date, '%Y-%m') as month,
        COUNT(*) as enrollments,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completions
    FROM enrollments
    WHERE enrollment_date >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
    GROUP BY DATE_FORMAT(enrollment_date, '%Y-%m')
    ORDER BY month ASC";

    $trendStmt = $db->prepare($trendQuery);
    $trendStmt->execute();
    $enrollmentTrend = $trendStmt->fetchAll(PDO::FETCH_ASSOC);

    // 3. หลักสูตรยอดนิยม
    $popularQuery = "SELECT 
        c.id, c.title_th, COUNT(e.id) as enrolled_count
    FROM courses c
    LEFT JOIN enrollments e ON c.id = e.course_id
    WHERE c.status = 'published'
    GROUP BY c.id
    ORDER BY enrolled_count DESC
    LIMIT 5";

    $popularStmt = $db->prepare($popularQuery);
    $popularStmt->execute();
    $popularCourses = $popularStmt->fetchAll(PDO::FETCH_ASSOC);

    // 4. การเติบโตของผู้ใช้
    $userGrowthQuery = "SELECT 
        DATE_FORMAT(created_at, '%Y-%m') as month,
        COUNT(*) as users
    FROM users
    WHERE created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
    GROUP BY DATE_FORMAT(created_at, '%Y-%m')
    ORDER BY month ASC";

    $userGrowthStmt = $db->prepare($userGrowthQuery);
    $userGrowthStmt->execute();
    $userGrowth = $userGrowthStmt->fetchAll(PDO::FETCH_ASSOC);

    // 5. สัดส่วนหลักสูตรตามประเภท
    $courseDistQuery = "SELECT 
        course_type as name,
        COUNT(*) as value
    FROM courses
    WHERE status = 'published'
    GROUP BY course_type";

    $courseDistStmt = $db->prepare($courseDistQuery);
    $courseDistStmt->execute();
    $courseDistribution = $courseDistStmt->fetchAll(PDO::FETCH_ASSOC);

    // 6. กิจกรรมล่าสุด
    $activitiesQuery = "SELECT * FROM (
    SELECT 
        'user_register' as type,
        CONCAT(u.first_name, ' ', u.last_name, ' ได้สมัครสมาชิก') as description,
        u.created_at as time
    FROM users u

    UNION ALL

    SELECT 
        'course_enroll' as type,
        CONCAT(u.first_name, ' ', u.last_name, ' ได้ลงทะเบียนเรียน ', c.title_th) as description,
        e.enrollment_date as time
    FROM enrollments e
    JOIN users u ON e.user_id = u.id
    JOIN courses c ON e.course_id = c.id
) as activities
ORDER BY time DESC
LIMIT 10";

    $activitiesStmt = $db->prepare($activitiesQuery);
    $activitiesStmt->execute();
    $recentActivities = $activitiesStmt->fetchAll(PDO::FETCH_ASSOC);

    // 7. ผู้ใช้ล่าสุด
    $recentUsersQuery = "SELECT 
        id, first_name, last_name, email, role, created_at,
        DATE_FORMAT(created_at, '%d %b %Y') as created_at_formatted
    FROM users
    ORDER BY created_at DESC
    LIMIT 5";

    $recentUsersStmt = $db->prepare($recentUsersQuery);
    $recentUsersStmt->execute();
    $recentUsers = $recentUsersStmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'status' => 'success',
        'stats' => [
            'totalUsers' => (int)$stats['total_users'],
            'totalCourses' => (int)$stats['total_courses'],
            'totalEnrollments' => (int)$stats['total_enrollments'],
            'totalRevenue' => (float)$stats['total_revenue'],
            'activeUsers' => (int)$stats['active_users'],
            'completedCourses' => (int)$stats['completed_courses'],
            'pendingEnrollments' => (int)$stats['pending_enrollments'],
            'publishedCourses' => (int)$stats['published_courses'],
        ],
        'charts' => [
            'enrollmentTrend' => $enrollmentTrend,
            'popularCourses' => $popularCourses,
            'userGrowth' => $userGrowth,
            'courseDistribution' => $courseDistribution,
        ],
        'recentActivities' => array_map(function ($activity) {
            $activity['time'] = date('d M Y H:i', strtotime($activity['time']));
            return $activity;
        }, $recentActivities),
        'recentUsers' => $recentUsers,
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
}

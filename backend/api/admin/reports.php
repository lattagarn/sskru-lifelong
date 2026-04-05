<?php
// backend/api/admin/reports.php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Max-Age: 3600");

require_once dirname(dirname(__DIR__)) . '/config/database.php';
require_once dirname(dirname(__DIR__)) . '/middleware/auth.php';

$user = AuthMiddleware::requireRole('super_admin');

$database = new Database();
$db = $database->getConnection();

$start = isset($_GET['start']) ? $_GET['start'] : date('Y-m-d', strtotime('-30 days'));
$end = isset($_GET['end']) ? $_GET['end'] : date('Y-m-d');
$type = isset($_GET['type']) ? $_GET['type'] : 'enrollment';

try {
    $data = [];

    if ($type === 'enrollment' || $type === 'all') {
        // แนวโน้มการลงทะเบียน
        $enrollQuery = "SELECT 
            DATE(enrollment_date) as date,
            COUNT(*) as count
        FROM enrollments
        WHERE enrollment_date BETWEEN :start AND :end
        GROUP BY DATE(enrollment_date)
        ORDER BY date ASC";

        $enrollStmt = $db->prepare($enrollQuery);
        $enrollStmt->bindParam(':start', $start);
        $enrollStmt->bindParam(':end', $end);
        $enrollStmt->execute();
        $data['enrollmentTrend'] = $enrollStmt->fetchAll(PDO::FETCH_ASSOC);
    }

    if ($type === 'revenue' || $type === 'all') {
        // รายได้
        $revenueQuery = "SELECT 
            DATE(payment_date) as date,
            SUM(amount) as amount
        FROM payments
        WHERE status = 'verified' AND payment_date BETWEEN :start AND :end
        GROUP BY DATE(payment_date)
        ORDER BY date ASC";

        $revenueStmt = $db->prepare($revenueQuery);
        $revenueStmt->bindParam(':start', $start);
        $revenueStmt->bindParam(':end', $end);
        $revenueStmt->execute();
        $data['revenueData'] = $revenueStmt->fetchAll(PDO::FETCH_ASSOC);
    }

    if ($type === 'course' || $type === 'all') {
        // หลักสูตรยอดนิยม
        $topQuery = "SELECT 
            c.id, c.title_th, c.course_type,
            COUNT(e.id) as enrollments,
            SUM(CASE WHEN e.status = 'completed' THEN 1 ELSE 0 END) as completions,
            SUM(CASE WHEN p.status = 'verified' THEN p.amount ELSE 0 END) as revenue
        FROM courses c
        LEFT JOIN enrollments e ON c.id = e.course_id
        LEFT JOIN payments p ON e.id = p.enrollment_id AND p.status = 'verified'
        WHERE e.enrollment_date BETWEEN :start AND :end OR e.enrollment_date IS NULL
        GROUP BY c.id
        ORDER BY enrollments DESC
        LIMIT 10";

        $topStmt = $db->prepare($topQuery);
        $topStmt->bindParam(':start', $start);
        $topStmt->bindParam(':end', $end);
        $topStmt->execute();
        $data['topCourses'] = $topStmt->fetchAll(PDO::FETCH_ASSOC);

        // สัดส่วนหลักสูตร
        $courseDistQuery = "SELECT 
            course_type as name,
            COUNT(*) as value
        FROM courses
        WHERE status = 'published'
        GROUP BY course_type";

        $courseDistStmt = $db->prepare($courseDistQuery);
        $courseDistStmt->execute();
        $data['courseStats'] = $courseDistStmt->fetchAll(PDO::FETCH_ASSOC);
    }

    if ($type === 'user' || $type === 'all') {
        // สถิติผู้ใช้
        $userStatsQuery = "SELECT 
            (SELECT COUNT(*) FROM users WHERE created_at BETWEEN :start AND :end) as new_users,
            (SELECT COUNT(*) FROM enrollments WHERE enrollment_date BETWEEN :start AND :end) as total_enrollments,
            (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE status = 'verified' AND payment_date BETWEEN :start AND :end) as total_revenue,
            (SELECT COUNT(*) FROM courses WHERE created_at BETWEEN :start AND :end) as new_courses,
            (SELECT COUNT(*) FROM courses WHERE status = 'published') as active_courses";

        $userStatsStmt = $db->prepare($userStatsQuery);
        $userStatsStmt->bindParam(':start', $start);
        $userStatsStmt->bindParam(':end', $end);
        $userStatsStmt->execute();
        $data['userStats'] = $userStatsStmt->fetch(PDO::FETCH_ASSOC);

        // ช่องทางการชำระเงิน
        $paymentQuery = "SELECT 
            payment_method as name,
            COUNT(*) as value
        FROM payments
        WHERE status = 'verified' AND payment_date BETWEEN :start AND :end
        GROUP BY payment_method";

        $paymentStmt = $db->prepare($paymentQuery);
        $paymentStmt->bindParam(':start', $start);
        $paymentStmt->bindParam(':end', $end);
        $paymentStmt->execute();
        $data['paymentMethods'] = $paymentStmt->fetchAll(PDO::FETCH_ASSOC);
    }

    echo json_encode([
        'status' => 'success',
        'data' => $data
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
}

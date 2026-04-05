<?php
// backend/api/stats.php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Max-Age: 3600");

require_once __DIR__ . '/../config/database.php';

$database = new Database();
$db = $database->getConnection();

// นับจำนวนหลักสูตร
$coursesQuery = "SELECT COUNT(*) as total FROM courses WHERE status = 'published'";
$coursesStmt = $db->prepare($coursesQuery);
$coursesStmt->execute();
$totalCourses = $coursesStmt->fetch(PDO::FETCH_ASSOC)['total'];

// นับจำนวนผู้เรียน
$studentsQuery = "SELECT COUNT(DISTINCT user_id) as total FROM enrollments WHERE status IN ('approved', 'completed')";
$studentsStmt = $db->prepare($studentsQuery);
$studentsStmt->execute();
$totalStudents = $studentsStmt->fetch(PDO::FETCH_ASSOC)['total'];

// นับจำนวนชั่วโมงเรียนทั้งหมด
$hoursQuery = "SELECT SUM(c.duration_hours) as total FROM courses c WHERE c.status = 'published'";
$hoursStmt = $db->prepare($hoursQuery);
$hoursStmt->execute();
$totalHours = $hoursStmt->fetch(PDO::FETCH_ASSOC)['total'];

// นับจำนวนใบประกาศ
$certificatesQuery = "SELECT COUNT(*) as total FROM certificates";
$certificatesStmt = $db->prepare($certificatesQuery);
$certificatesStmt->execute();
$totalCertificates = $certificatesStmt->fetch(PDO::FETCH_ASSOC)['total'];

echo json_encode([
    'status' => 'success',
    'total_courses' => (int)$totalCourses,
    'total_students' => (int)$totalStudents,
    'total_hours' => (int)$totalHours,
    'total_certificates' => (int)$totalCertificates
]);

<?php
// backend/api/courses/featured.php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Max-Age: 3600");

require_once __DIR__ . '/../../config/database.php';

// ดึงข้อมูลจากฐานข้อมูล
try {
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

    $limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 3;

    // ใช้ named placeholder หรือ integer placeholder อย่างใดอย่างหนึ่ง
    $query = "SELECT c.*, cat.name_th as category_name 
              FROM courses c
              LEFT JOIN course_categories cat ON c.category_id = cat.id
              WHERE c.status = 'published' 
              ORDER BY c.id ASC 
              LIMIT " . $limit;  // ใช้ direct value แทน placeholder

    $stmt = $db->prepare($query);
    $stmt->execute();
    $courses = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'status' => 'success',
        'data' => $courses,
        'count' => count($courses)
    ], JSON_UNESCAPED_UNICODE);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}

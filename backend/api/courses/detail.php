<?php
// backend/api/courses/detail.php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Max-Age: 3600");

require_once __DIR__ . '/../../config/database.php';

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

    // รับค่า id จาก query parameter
    $id = isset($_GET['id']) ? (int)$_GET['id'] : 0;

    if ($id <= 0) {
        http_response_code(400);
        echo json_encode([
            'status' => 'error',
            'message' => 'Invalid course ID'
        ]);
        exit;
    }

    // ดึงข้อมูลหลักสูตรตาม ID
    $query = "SELECT c.*, cat.name_th as category_name 
              FROM courses c
              LEFT JOIN course_categories cat ON c.category_id = cat.id
              WHERE c.id = :id AND c.status = 'published'";

    $stmt = $db->prepare($query);
    $stmt->bindParam(':id', $id, PDO::PARAM_INT);
    $stmt->execute();

    $course = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$course) {
        http_response_code(404);
        echo json_encode([
            'status' => 'error',
            'message' => 'Course not found'
        ]);
        exit;
    }

    // ถ้าเป็นหลักสูตรที่มีรายวิชาย่อย (credit_bank หรือ competency_credit_bank) และมี has_credit_subjects = 1
    if (($course['course_type'] === 'credit_bank' || $course['course_type'] === 'competency_credit_bank')) {
        $subjectsQuery = "SELECT * FROM course_credit_subjects 
                          WHERE parent_course_id = :course_id 
                          AND status = 'active'";

        $subjectsStmt = $db->prepare($subjectsQuery);
        $subjectsStmt->bindParam(':course_id', $id, PDO::PARAM_INT);
        $subjectsStmt->execute();

        $creditSubjects = $subjectsStmt->fetchAll(PDO::FETCH_ASSOC);
        $course['credit_subjects'] = $creditSubjects;
    }

    echo json_encode([
        'status' => 'success',
        'data' => $course
    ], JSON_UNESCAPED_UNICODE);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}

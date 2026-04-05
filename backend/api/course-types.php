<?php
// backend/api/course-types.php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Max-Age: 3600");

require_once __DIR__ . '/../config/database.php';

$database = new Database();
$db = $database->getConnection();

// ดึงข้อมูลประเภทหลักสูตร
$query = "SELECT * FROM course_categories WHERE status = 'active' ORDER BY sort_order";
$stmt = $db->prepare($query);
$stmt->execute();
$categories = $stmt->fetchAll(PDO::FETCH_ASSOC);

// ถ้าไม่มีข้อมูลในฐานข้อมูล ให้ใช้ค่าเริ่มต้น
if (empty($categories)) {
    $categories = [
        [
            'id' => 1,
            'name' => 'หลักสูตรเพิ่มพูนความรู้',
            'slug' => 'knowledge',
            'description' => 'พัฒนาทักษะและความรู้ใหม่ เพื่อการเติบโตในสายอาชีพ',
            'features' => json_encode(['เรียนออนไลน์', 'ใบประกาศนียบัตร', 'ไม่มีค่าใช้จ่าย']),
            'courses_count' => 45
        ],
        [
            'id' => 2,
            'name' => 'หลักสูตรรับรองสมรรถนะ',
            'slug' => 'competency',
            'description' => 'รับรองความสามารถด้วยมาตรฐานวิชาชีพ',
            'features' => json_encode(['ทดสอบสมรรถนะ', 'รับรองมาตรฐาน', 'เพิ่มโอกาสทางอาชีพ']),
            'courses_count' => 28
        ],
        [
            'id' => 3,
            'name' => 'หลักสูตรสะสมคลังหน่วยกิต',
            'slug' => 'credit_bank',
            'description' => 'สะสมหน่วยกิตเพื่อเทียบโอนสู่ระบบการศึกษา',
            'features' => json_encode(['สะสมหน่วยกิต', 'เทียบโอนได้', 'เรียนต่อเนื่อง']),
            'courses_count' => 32
        ]
    ];
}

echo json_encode([
    'status' => 'success',
    'data' => $categories
]);

<?php
// backend/api/course-stats.php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Max-Age: 3600");

require_once __DIR__ . '/../config/database.php';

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

    // นับจำนวนหลักสูตรทั้งหมด
    $totalQuery = "SELECT COUNT(*) as total FROM courses WHERE status = 'published'";
    $totalStmt = $db->prepare($totalQuery);
    $totalStmt->execute();
    $total = $totalStmt->fetch(PDO::FETCH_ASSOC)['total'];

    // นับจำนวนหลักสูตรแยกตามประเภท
    $knowledgeQuery = "SELECT COUNT(*) as count FROM courses WHERE course_type = 'knowledge' AND status = 'published'";
    $knowledgeStmt = $db->prepare($knowledgeQuery);
    $knowledgeStmt->execute();
    $knowledge = $knowledgeStmt->fetch(PDO::FETCH_ASSOC)['count'];

    $competencyQuery = "SELECT COUNT(*) as count FROM courses WHERE course_type = 'competency' AND status = 'published'";
    $competencyStmt = $db->prepare($competencyQuery);
    $competencyStmt->execute();
    $competency = $competencyStmt->fetch(PDO::FETCH_ASSOC)['count'];

    $creditBankQuery = "SELECT COUNT(*) as count FROM courses WHERE course_type = 'credit_bank' AND status = 'published'";
    $creditBankStmt = $db->prepare($creditBankQuery);
    $creditBankStmt->execute();
    $creditBank = $creditBankStmt->fetch(PDO::FETCH_ASSOC)['count'];

    $competencyCreditBankQuery = "SELECT COUNT(*) as count FROM courses WHERE course_type = 'competency_credit_bank' AND status = 'published'";
    $competencyCreditBankStmt = $db->prepare($competencyCreditBankQuery);
    $competencyCreditBankStmt->execute();
    $competencyCreditBank = $competencyCreditBankStmt->fetch(PDO::FETCH_ASSOC)['count'];

    echo json_encode([
        'status' => 'success',
        'total' => (int)$total,
        'knowledge' => (int)$knowledge,
        'competency' => (int)$competency,
        'credit_bank' => (int)$creditBank,
        'competency_credit_bank' => (int)$competencyCreditBank
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}

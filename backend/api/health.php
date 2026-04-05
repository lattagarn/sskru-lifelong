<?php
// backend/api/health.php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Max-Age: 3600");

require_once __DIR__ . '/../config/database.php';

$database = new Database();
$db = $database->getConnection();

$response = [
    'status' => 'healthy',
    'timestamp' => date('Y-m-d H:i:s'),
    'services' => [
        'api' => 'up',
        'database' => 'unknown'
    ],
    'version' => '1.0.0'
];

// Check database connection
try {
    if ($db) {
        $stmt = $db->query("SELECT 1");
        if ($stmt) {
            $response['services']['database'] = 'up';
        }
    }
} catch (Exception $e) {
    $response['services']['database'] = 'down';
    $response['status'] = 'degraded';
}

echo json_encode($response);

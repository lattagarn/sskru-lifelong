<?php
// backend/api/user-profile.php

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

require_once __DIR__ . '/../config/database.php';

$headers = getallheaders();
$auth_header = $headers['Authorization'] ?? '';

if (!$auth_header) {
    http_response_code(401);
    echo json_encode([
        "status" => "error",
        "message" => "No authorization header"
    ]);
    exit;
}

$token = str_replace("Bearer ", "", $auth_header);

$token_parts = explode('.', $token);

if (count($token_parts) !== 3) {
    http_response_code(401);
    echo json_encode([
        "status" => "error",
        "message" => "Invalid token"
    ]);
    exit;
}

$payload = json_decode(base64_decode($token_parts[1]), true);
$userId = $payload["id"] ?? 0;

if (!$userId) {
    http_response_code(401);
    echo json_encode([
        "status" => "error",
        "message" => "Invalid token payload"
    ]);
    exit;
}

$database = new Database();
$db = $database->getConnection();

$query = "SELECT 
    id,
    username,
    email,
    first_name,
    last_name,
    first_name_en,
    last_name_en,
    phone,
    citizen_id,
    birthdate,
    gender,
    address,
    profile_image,
    role,
    status,
    created_at,
    last_login
FROM users 
WHERE id = :id AND status = 'active'";

$stmt = $db->prepare($query);
$stmt->bindParam(":id", $userId);
$stmt->execute();

if ($stmt->rowCount() === 0) {
    http_response_code(404);
    echo json_encode([
        "status" => "error",
        "message" => "User not found"
    ]);
    exit;
}

$user = $stmt->fetch(PDO::FETCH_ASSOC);

echo json_encode([
    "status" => "success",
    "data" => $user
]);

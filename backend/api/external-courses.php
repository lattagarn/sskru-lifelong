<?php
// backend/api/external-courses.php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

error_reporting(E_ALL);
ini_set('display_errors', 1);

try {
    // URL ของ API บน asc.sskru.ac.th
    $api_url = 'https://asc.sskru.ac.th/c4asms-api.php?api_key=sskru-lifelong-api-2026';

    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $api_url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 10);
    curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);

    $response = curl_exec($ch);
    $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);

    if (curl_error($ch)) {
        throw new Exception('Curl error: ' . curl_error($ch));
    }

    curl_close($ch);

    if ($http_code !== 200) {
        throw new Exception("API returned HTTP code: $http_code");
    }

    $data = json_decode($response, true);

    if (!$data || !isset($data['status']) || $data['status'] !== 'success') {
        throw new Exception('Invalid API response');
    }

    // ส่งข้อมูลกลับไปยัง Frontend
    echo json_encode([
        'status' => 'success',
        'data' => $data['data'],
        'count' => $data['count']
    ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
} catch (Exception $e) {
    // ส่ง error response แทน mock data
    http_response_code(503); // Service Unavailable

    echo json_encode([
        'status' => 'error',
        'message' => 'External service unavailable: ' . $e->getMessage(),
        'code' => 'EXTERNAL_API_ERROR'
    ]);
}

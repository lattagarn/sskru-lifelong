<?php

if (isset($_SERVER['HTTP_ORIGIN'])) {
    header("Access-Control-Allow-Origin: {$_SERVER['HTTP_ORIGIN']}");
    header('Access-Control-Allow-Credentials: true');
    header('Access-Control-Max-Age: 86400');    // cache for 1 day
}

// Access-Control headers are received during OPTIONS requests
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    if (isset($_SERVER['HTTP_ACCESS_CONTROL_REQUEST_METHOD']))
        header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");

    if (isset($_SERVER['HTTP_ACCESS_CONTROL_REQUEST_HEADERS']))
        header("Access-Control-Allow-Headers: {$_SERVER['HTTP_ACCESS_CONTROL_REQUEST_HEADERS']}");

    exit(0);
}


// ---------------- CORS ----------------
header("Content-Type: application/json; charset=UTF-8");

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Access-Control-Max-Age: 86400");

// Handle preflight request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// ---------------- Request ----------------

$method = $_SERVER['REQUEST_METHOD'];

// GET endpoint
$endpoint = $_GET['endpoint'] ?? '';

// POST endpoint
if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $endpoint = $input['endpoint'] ?? '';
}

// ---------------- Router ----------------

switch ($method) {

    case 'GET':
        handleGetRequest($endpoint);
        break;

    case 'POST':
        handlePostRequest($endpoint);
        break;

    default:
        http_response_code(405);
        echo json_encode([
            "error" => "Method not allowed"
        ]);
        break;
}

// ---------------- GET ----------------

function handleGetRequest($endpoint)
{
    switch ($endpoint) {

        case 'health':
            require_once __DIR__ . '/api/health.php';
            break;

        case 'featured-courses':
            require_once __DIR__ . '/api/courses/featured.php';
            break;

        case 'all-courses':
            require_once __DIR__ . '/api/courses/all.php';
            break;

        case 'course-detail':
            require_once __DIR__ . '/api/courses/detail.php';
            break;

        case 'stats':
            require_once __DIR__ . '/api/stats.php';
            break;

        case 'course-types':
            require_once __DIR__ . '/api/course-types.php';
            break;

        case 'check-email':
            require_once __DIR__ . '/api/check-email.php';
            break;

        case 'user-profile':
            require_once __DIR__ . '/api/user-profile.php';
            break;

        case 'user-dashboard':
            require_once __DIR__ . '/api/user/dashboard.php';
            break;

        case 'course-stats':
            require_once __DIR__ . '/api/course-stats.php';
            break;

        case 'check-enrollment':
            require_once __DIR__ . '/api/check-enrollment.php';
            break;

        case 'external-courses':
            require_once __DIR__ . '/api/external-courses.php';
            break;

        case 'credit-bank':
            require_once __DIR__ . '/api/user/credit-bank.php';
            break;

        case 'my-courses':
            require_once __DIR__ . '/api/user/my-courses.php';
            break;

        case 'my-certificates':
            require_once __DIR__ . '/api/user/my-certificates.php';
            break;

        case 'admin-users':
            require_once __DIR__ . '/api/admin/users.php';
            break;

        case 'admin-dashboard':
            require_once __DIR__ . '/api/admin/dashboard.php';
            break;

        case 'admin-courses':
            require_once __DIR__ . '/api/admin/courses.php';
            break;

        case 'admin-reports':
            require_once __DIR__ . '/api/admin/reports.php';
            break;

        case 'admin-reports-export':
            require_once __DIR__ . '/api/admin/reports-export.php';
            break;

        case '':
            echo json_encode([
                "name" => "SSKRU Lifelong Learning API",
                "version" => "1.0.0",
                "status" => "running",
                "timestamp" => date('Y-m-d H:i:s'),
                "endpoints" => [
                    "/?endpoint=health" => "Health check",
                    "/?endpoint=featured-courses&limit=3" => "Get featured courses",
                    "/?endpoint=all-courses" => "Get all courses",
                    "/?endpoint=course-detail&id=1" => "Get course detail by ID",
                    "/?endpoint=stats" => "Get statistics",
                    "/?endpoint=course-types" => "Get course types",
                    "/?endpoint=course-stats" => "Get course statistics",
                    "/?endpoint=check-email&email=test@test.com" => "Check email",
                    "/?endpoint=check-enrollment&course_id=1&user_id=1" => "Check enrollment",
                    "/?endpoint=user-profile" => "Get user profile",
                    "/?endpoint=user-dashboard" => "Get user dashboard"
                ],
                "post_endpoints" => [
                    "POST / (endpoint=register)" => "Register user",
                    "POST / (endpoint=login)" => "Login user",
                    "POST / (endpoint=update-user-details)" => "Update user details",
                    "POST / (endpoint=update-profile)" => "Update profile",
                    "POST / (endpoint=change-password)" => "Change password",
                    "POST / (endpoint=update-profile-image)" => "Update profile image",
                    "POST / (endpoint=enroll)" => "Enroll course"
                ]
            ], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
            break;

        default:
            http_response_code(404);
            echo json_encode([
                "error" => "Endpoint not found",
                "endpoint" => $endpoint
            ]);
            break;
    }
}

// ---------------- POST ----------------

function handlePostRequest($endpoint)
{
    switch ($endpoint) {

        case 'register':
            require_once __DIR__ . '/api/register.php';
            break;

        case 'login':
            require_once __DIR__ . '/api/login.php';
            break;

        case 'update-user-details':
            require_once __DIR__ . '/api/update-user-details.php';
            break;

        case 'update-profile':
            require_once __DIR__ . '/api/update-profile.php';
            break;

        case 'change-password':
            require_once __DIR__ . '/api/change-password.php';
            break;

        case 'update-profile-image':
            require_once __DIR__ . '/api/update-profile-image.php';
            break;

        case 'enroll':
            require_once __DIR__ . '/api/enroll.php';
            break;

        default:
            http_response_code(404);
            echo json_encode([
                "error" => "POST endpoint not found",
                "endpoint" => $endpoint
            ]);
            break;
    }
}

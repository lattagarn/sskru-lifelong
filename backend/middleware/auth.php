<?php
// backend/middleware/auth.php
require_once __DIR__ . '/../config/jwt.php';

class AuthMiddleware
{

    public static function authenticate()
    {
        $headers = function_exists('getallheaders') ? getallheaders() : [];

        $auth_header = $headers['Authorization'] ?? $headers['authorization'] ?? null;

        if (!$auth_header) {
            http_response_code(401);
            echo json_encode([
                'status' => 'error',
                'message' => 'No authorization header'
            ]);
            exit;
        }

        $auth_header = $headers['Authorization'];
        $token = str_replace('Bearer ', '', $auth_header);

        try {
            $payload = JWT::decode($token);
            return $payload;
        } catch (Exception $e) {
            http_response_code(401);
            echo json_encode([
                'status' => 'error',
                'message' => 'Invalid token: ' . $e->getMessage()
            ]);
            exit;
        }
    }

    public static function requireRole($required_role)
    {
        $user = self::authenticate();

        // ตรวจสอบว่าเป็น super_admin หรือมี role ตรงกัน
        if ($user['role'] !== $required_role && $user['role'] !== 'super_admin') {
            http_response_code(403);
            echo json_encode([
                'status' => 'error',
                'message' => 'Insufficient permissions'
            ]);
            exit;
        }

        return $user;
    }
}

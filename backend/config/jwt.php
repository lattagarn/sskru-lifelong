<?php
// backend/config/jwt.php

class JWT
{
    private static $secret_key = 'SskruLifelong2024SecretKey';
    private static $encrypt = ['HS256'];

    public static function encode($payload)
    {
        $header = ['alg' => 'HS256', 'typ' => 'JWT'];
        $segments = [];
        $segments[] = self::base64UrlEncode(json_encode($header));
        $segments[] = self::base64UrlEncode(json_encode($payload));
        $signing_input = implode('.', $segments);
        $signature = self::sign($signing_input, self::$secret_key);
        $segments[] = self::base64UrlEncode($signature);
        return implode('.', $segments);
    }

    public static function decode($token)
    {
        if (empty($token)) {
            throw new Exception('Invalid token');
        }

        $segments = explode('.', $token);
        if (count($segments) != 3) {
            throw new Exception('Invalid token format');
        }

        list($header_b64, $payload_b64, $signature_b64) = $segments;

        $signature = self::base64UrlDecode($signature_b64);
        $signing_input = $header_b64 . '.' . $payload_b64;

        if (!self::verify($signing_input, $signature, self::$secret_key)) {
            throw new Exception('Invalid signature');
        }

        $payload = json_decode(self::base64UrlDecode($payload_b64), true);

        // Check expiration
        if (isset($payload['exp']) && $payload['exp'] < time()) {
            throw new Exception('Token expired');
        }

        return $payload;
    }

    private static function sign($input, $key)
    {
        return hash_hmac('sha256', $input, $key, true);
    }

    private static function verify($input, $signature, $key)
    {
        $expected = self::sign($input, $key);
        return hash_equals($expected, $signature);
    }

    private static function base64UrlEncode($text)
    {
        return str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($text));
    }

    private static function base64UrlDecode($text)
    {
        return base64_decode(str_replace(['-', '_'], ['+', '/'], $text));
    }
}

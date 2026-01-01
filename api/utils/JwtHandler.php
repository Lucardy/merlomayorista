<?php
require_once __DIR__ . '/../vendor/autoload.php';
use \Firebase\JWT\JWT;
use \Firebase\JWT\Key;

class JwtHandler {
    private $jwt_secret;
    private $token_expiry;

    public function __construct() {
        $this->jwt_secret = "multitecno_secret_key_2024"; // En producción, usar una clave más segura
        $this->token_expiry = 3600; // 1 hora
    }

    public function generateToken($payload) {
        $issued_at = time();
        $expire = $issued_at + $this->token_expiry;

        $token_payload = array(
            "iat" => $issued_at,
            "exp" => $expire,
            "data" => $payload
        );

        return JWT::encode($token_payload, $this->jwt_secret, 'HS256');
    }

    public function validateToken($token) {
        try {
            $decoded = JWT::decode($token, new Key($this->jwt_secret, 'HS256'));
            return $decoded->data;
        } catch (Exception $e) {
            return false;
        }
    }
} 
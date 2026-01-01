<?php
require_once __DIR__ . '/Response.php';

function session_start_secure(): void {
    static $started = false;
    if ($started) return;

    $isHttps = isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on';
    
    // Configuración más permisiva para desarrollo
    $params = [
        'lifetime' => 0,
        'path' => '/',
        'domain' => '',
        'secure' => false, // Cambiar a false para desarrollo local
        'httponly' => true,
        'samesite' => 'Lax',
    ];
    
    if (PHP_VERSION_ID >= 70300) {
        session_set_cookie_params($params);
    } else {
        // Fallback básico para versiones antiguas
        session_set_cookie_params(0, '/; samesite=Lax', '', false, true);
    }
    
    session_start();
    $started = true;
}

function require_auth(): array {
    session_start_secure();
    
    if (!isset($_SESSION['usuario'])) {
        Response::unauthorized('No autenticado');
    }
    
    return $_SESSION['usuario'];
}

function require_admin(): array {
    $user = require_auth();
    
    if (!isset($user['rol_nombre']) || $user['rol_nombre'] !== 'admin') {
        Response::forbidden('Acceso denegado: se requiere rol admin');
    }
    
    return $user;
}



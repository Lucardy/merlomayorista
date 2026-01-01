<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../utils/Response.php';
require_once __DIR__ . '/../../utils/Auth.php';

header('Content-Type: application/json');

try {
    // Iniciar sesión
    session_start_secure();
    
    // Información de debug
    $debug_info = [
        'session_id' => session_id(),
        'session_status' => session_status(),
        'session_data' => $_SESSION,
        'cookies' => $_COOKIE,
        'headers' => getallheaders(),
        'server_vars' => [
            'HTTP_ORIGIN' => $_SERVER['HTTP_ORIGIN'] ?? 'No definido',
            'HTTP_REFERER' => $_SERVER['HTTP_REFERER'] ?? 'No definido',
            'HTTP_HOST' => $_SERVER['HTTP_HOST'] ?? 'No definido',
            'REQUEST_METHOD' => $_SERVER['REQUEST_METHOD'] ?? 'No definido'
        ]
    ];
    
    // Verificar si hay usuario en sesión
    if (isset($_SESSION['usuario'])) {
        Response::success([
            'authenticated' => true,
            'user' => $_SESSION['usuario'],
            'debug' => $debug_info
        ], 'Usuario autenticado');
    } else {
        Response::success([
            'authenticated' => false,
            'debug' => $debug_info
        ], 'Usuario no autenticado');
    }
    
} catch (Exception $e) {
    Response::serverError('Error al verificar sesión: ' . $e->getMessage());
}
?>

<?php
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Access-Control-Allow-Headers, Content-Type, Access-Control-Allow-Methods, Authorization, X-Requested-With');

require_once __DIR__ . '/../../controllers/AuthController.php';
require_once __DIR__ . '/../../utils/Response.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo Response::methodNotAllowed();
    exit();
}

try {
    $headers = getallheaders();
    if (!isset($headers['Authorization'])) {
        echo Response::error('Token no proporcionado', 401);
        exit();
    }

    $token = str_replace('Bearer ', '', $headers['Authorization']);
    
    $authController = new AuthController();
    $result = $authController->validarToken($token);
    
    echo $result;

} catch (Exception $e) {
    echo Response::serverError('Error en el servidor');
} 
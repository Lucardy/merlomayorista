<?php
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Access-Control-Allow-Headers, Content-Type, Access-Control-Allow-Methods, Authorization, X-Requested-With');

require_once __DIR__ . '/../../controllers/AuthController.php';
require_once __DIR__ . '/../../utils/Response.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::methodNotAllowed();
}

try {
    $data = json_decode(file_get_contents("php://input"), true);
    
    if (!isset($data['nombre']) || !isset($data['apellido']) || 
        !isset($data['email']) || !isset($data['password']) || 
        !isset($data['rol_id'])) {
        Response::error('Todos los campos son requeridos', 422);
    }

    $authController = new AuthController();
    $authController->registro($data);

} catch (Exception $e) {
    Response::serverError('Error en el servidor');
} 
<?php
require_once '../../config/cors.php';
require_once '../../controllers/AuthController.php';
require_once '../../utils/Response.php';

// Verificar que sea una petición POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::methodNotAllowed('Método no permitido');
}

try {
    // Obtener y decodificar el JSON del body
    $json = file_get_contents('php://input');
    $data = json_decode($json, true);

    // Validar que se hayan enviado los campos requeridos
    if (!isset($data['email']) || !isset($data['password'])) {
        Response::error('Email y password son requeridos', 422);
    }

    $authController = new AuthController();
    $authController->login($data['email'], $data['password']);
} catch (Exception $e) {
    Response::serverError($e->getMessage());
} 
<?php
require_once '../../config/cors.php';
require_once '../../controllers/AuthController.php';
require_once '../../utils/Response.php';

// Verificar que sea una petición POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::methodNotAllowed('Método no permitido');
}

try {
    $authController = new AuthController();
    $authController->logout();
} catch (Exception $e) {
    Response::serverError($e->getMessage());
} 
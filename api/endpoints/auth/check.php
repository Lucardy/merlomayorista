<?php
require_once '../../config/cors.php';
require_once '../../controllers/AuthController.php';
require_once '../../utils/Response.php';

// Verificar que sea una petición GET
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::methodNotAllowed('Método no permitido');
}

try {
    $authController = new AuthController();
    $authController->verificarSesion();
} catch (Exception $e) {
    Response::serverError($e->getMessage());
} 
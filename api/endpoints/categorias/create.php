<?php
require_once __DIR__ . '/../../controllers/CategoriaController.php';
require_once __DIR__ . '/../../utils/Response.php';
require_once __DIR__ . '/../../utils/Auth.php';

// Verificar que sea una petición POST
if($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::methodNotAllowed();
}

try {
    // Requiere admin
    require_admin();

    // Obtener los datos enviados
    $data = json_decode(file_get_contents("php://input"));
    
    if (!$data) {
        Response::error('Datos JSON inválidos');
    }

    // Validar datos requeridos
    if (empty($data->nombre)) {
        Response::error('El nombre es requerido');
    }

    // Crear la categoría
    $controller = new CategoriaController();
    $controller->crear($data);
} catch (Exception $e) {
    Response::serverError($e->getMessage());
}
?> 
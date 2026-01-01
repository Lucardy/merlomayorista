<?php
require_once __DIR__ . '/../../controllers/CategoriaController.php';
require_once __DIR__ . '/../../utils/Response.php';
require_once __DIR__ . '/../../utils/Auth.php';

// Verificar que sea una petición PUT
if($_SERVER['REQUEST_METHOD'] !== 'PUT') {
    Response::methodNotAllowed();
}

// Verificar que se proporcionó un ID
if(!isset($_GET['id'])) {
    Response::error('ID de categoría no proporcionado');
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

    // Actualizar la categoría
    $controller = new CategoriaController();
    $controller->actualizar($_GET['id'], $data);
} catch (Exception $e) {
    Response::serverError($e->getMessage());
}
?> 
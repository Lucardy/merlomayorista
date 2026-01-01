<?php
require_once __DIR__ . '/../../controllers/CategoriaController.php';
require_once __DIR__ . '/../../utils/Response.php';
require_once __DIR__ . '/../../utils/Auth.php';

// Verificar que sea una petición DELETE
if($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
    Response::methodNotAllowed();
}

// Verificar que se proporcionó un ID
if(!isset($_GET['id'])) {
    Response::error('ID de categoría no proporcionado');
}

try {
    // Requiere admin
    require_admin();
    // Eliminar la categoría
    $controller = new CategoriaController();
    $controller->eliminar($_GET['id']);
} catch (Exception $e) {
    Response::serverError($e->getMessage());
}
?> 
<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../controllers/CategoriaController.php';
require_once __DIR__ . '/../../utils/Response.php';

// Verificar que sea una petición GET
if($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::methodNotAllowed();
}

try {
    $controller = new CategoriaController();
    
    // Si hay un ID en la URL, obtener una categoría específica
    if(isset($_GET['id'])) {
        $controller->obtenerUno($_GET['id']);
    } else {
        // Si no hay ID, obtener todas las categorías
        $controller->obtenerTodos();
    }
} catch (Exception $e) {
    Response::serverError($e->getMessage());
}
?> 
<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../controllers/ProductoController.php';
require_once __DIR__ . '/../../utils/Response.php';

header('Content-Type: application/json');

try {
    $controller = new ProductoController();

    // Si hay un ID en la URL, obtener un producto específico
    if(isset($_GET['id'])) {
        $controller->obtenerUno($_GET['id']);
    } 
    // Si hay un categoria_id en la URL, obtener productos por categoría
    else if(isset($_GET['categoria_id'])) {
        $controller->obtenerPorCategoria($_GET['categoria_id']);
    }
    // Si no hay parámetros, obtener todos los productos
    else {
        $controller->obtenerTodos();
    }
} catch (Exception $e) {
    Response::serverError('Error en el servidor: ' . $e->getMessage());
}
?> 
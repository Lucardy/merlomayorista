<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../controllers/ProductoController.php';
require_once __DIR__ . '/../../utils/Response.php';
require_once __DIR__ . '/../../utils/Auth.php';

// Verificar que sea una petición DELETE
if($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
    Response::methodNotAllowed('Método no permitido');
}

// Obtener el ID de la URL
if(!isset($_GET['id'])) {
    Response::error('ID no proporcionado');
}

try {
    // Requiere admin
    require_admin();

    // Eliminar el producto
    $controller = new ProductoController();
    $resultado = $controller->eliminar($_GET['id']);
    
    Response::success($resultado, 'Producto eliminado correctamente');
} catch (Exception $e) {
    Response::serverError('Error al eliminar el producto: ' . $e->getMessage());
}
?> 
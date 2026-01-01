<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../controllers/ProductoController.php';
require_once __DIR__ . '/../../utils/Response.php';
require_once __DIR__ . '/../../utils/Auth.php';

// Verificar que sea una petición PUT
if($_SERVER['REQUEST_METHOD'] !== 'PUT') {
    Response::methodNotAllowed('Método no permitido');
}

// Obtener el ID de la URL
if(!isset($_GET['id'])) {
    Response::error('ID no proporcionado');
}

try {
    // Requiere admin
    require_admin();

    // Obtener los datos enviados
    $data = json_decode(file_get_contents("php://input"), true);
    
    if (json_last_error() !== JSON_ERROR_NONE) {
        throw new Exception('Error al decodificar los datos JSON: ' . json_last_error_msg());
    }

    // Actualizar el producto
    $controller = new ProductoController();
    $resultado = $controller->actualizar($_GET['id'], $data);
    
    Response::success($resultado, 'Producto actualizado correctamente');
} catch (Exception $e) {
    Response::serverError('Error al actualizar el producto: ' . $e->getMessage());
}
?> 
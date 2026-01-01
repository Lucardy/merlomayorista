<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../../controllers/StockController.php';
require_once __DIR__ . '/../../utils/Response.php';

$controller = new StockController();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $producto_id = isset($_GET['producto_id']) ? $_GET['producto_id'] : null;
    $talle_id = isset($_GET['talle_id']) ? $_GET['talle_id'] : null;
    
    $controller->obtenerHistorial($producto_id, $talle_id);
} else {
    Response::methodNotAllowed('Método no permitido');
} 
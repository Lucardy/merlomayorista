<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../../controllers/StockController.php';
require_once __DIR__ . '/../../utils/Response.php';

$controller = new StockController();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (isset($_GET['producto_id'])) {
        $controller->obtenerStockProducto($_GET['producto_id']);
    } else {
        Response::error('ID de producto no proporcionado');
    }
} else {
    Response::methodNotAllowed('Método no permitido');
}
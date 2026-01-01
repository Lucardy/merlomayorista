<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../../controllers/StockController.php';
require_once __DIR__ . '/../../utils/Response.php';

$controller = new StockController();

if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    if (!isset($_GET['producto_id']) || !isset($_GET['talle_id'])) {
        Response::error('Faltan parámetros requeridos');
    }
    
    $datos = json_decode(file_get_contents('php://input'), true);
    if (!isset($datos['cantidad'])) {
        Response::error('Cantidad no proporcionada');
    }
    
    $controller->actualizarStock($_GET['producto_id'], $_GET['talle_id'], $datos['cantidad']);
} else {
    Response::methodNotAllowed('Método no permitido');
} 
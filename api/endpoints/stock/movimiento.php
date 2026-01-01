<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../../controllers/StockController.php';
require_once __DIR__ . '/../../utils/Response.php';

$controller = new StockController();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $datos = json_decode(file_get_contents('php://input'), true);
    $controller->registrarMovimiento($datos);
} else {
    Response::methodNotAllowed('Método no permitido');
}
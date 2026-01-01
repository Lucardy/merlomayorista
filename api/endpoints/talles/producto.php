<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../../controllers/TalleController.php';

$controller = new TalleController();

if (!isset($_GET['producto_id'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'ID de producto no proporcionado']);
    exit;
}

$producto_id = $_GET['producto_id'];

switch ($_SERVER['REQUEST_METHOD']) {
    case 'GET':
        echo $controller->obtenerTallesProducto($producto_id);
        break;
        
    case 'POST':
        if (!isset($_GET['talle_id'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'ID de talle no proporcionado']);
            break;
        }
        echo $controller->asignarTalleProducto($producto_id, $_GET['talle_id']);
        break;
        
    case 'DELETE':
        if (!isset($_GET['talle_id'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'ID de talle no proporcionado']);
            break;
        }
        echo $controller->quitarTalleProducto($producto_id, $_GET['talle_id']);
        break;
        
    default:
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Método no permitido']);
} 
<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../../controllers/TalleController.php';

$controller = new TalleController();

switch ($_SERVER['REQUEST_METHOD']) {
    case 'GET':
        echo $controller->listarTipos();
        break;
        
    case 'POST':
        $datos = json_decode(file_get_contents('php://input'), true);
        echo $controller->crearTipo($datos);
        break;
        
    case 'PUT':
        if (!isset($_GET['id'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'ID no proporcionado']);
            break;
        }
        $datos = json_decode(file_get_contents('php://input'), true);
        echo $controller->actualizarTipo($_GET['id'], $datos);
        break;
        
    case 'DELETE':
        if (!isset($_GET['id'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'ID no proporcionado']);
            break;
        }
        echo $controller->eliminarTipo($_GET['id']);
        break;
        
    default:
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Método no permitido']);
} 
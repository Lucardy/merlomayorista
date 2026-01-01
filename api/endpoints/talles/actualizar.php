<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../../controllers/TalleController.php';

$controller = new TalleController();

if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    if (!isset($_GET['id'])) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'ID no proporcionado']);
        exit;
    }
    
    $datos = json_decode(file_get_contents('php://input'), true);
    echo $controller->actualizarTalle($_GET['id'], $datos);
} else {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Método no permitido']);
} 
<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../../controllers/TalleController.php';

$controller = new TalleController();

if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    if (!isset($_GET['id'])) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'ID no proporcionado']);
        exit;
    }
    
    echo $controller->eliminarTalle($_GET['id']);
} else {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Método no permitido']);
} 
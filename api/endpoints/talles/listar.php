<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../../controllers/TalleController.php';

$controller = new TalleController();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (isset($_GET['tipo_id'])) {
        echo $controller->obtenerTallesPorTipo($_GET['tipo_id']);
    } else {
        echo $controller->listarTalles();
    }
} else {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Método no permitido']);
} 
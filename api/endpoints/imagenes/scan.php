<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../controllers/ImagenesController.php';

// Manejar preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/../../controllers/ImagenesController.php';

try {
    $controller = new ImagenesController();
    
    $metodo = $_SERVER['REQUEST_METHOD'];
    $accion = $_GET['accion'] ?? '';
    
    switch ($metodo) {
        case 'GET':
            switch ($accion) {
                case 'estadisticas':
                    $controller->obtenerEstadisticas();
                    break;
                    
                default:
                    http_response_code(400);
                    echo json_encode([
                        'status' => 'error',
                        'message' => 'Acción no válida. Use: estadisticas, escanear, limpiar'
                    ]);
                    break;
            }
            break;
            
        case 'POST':
            switch ($accion) {
                case 'escanear':
                    $controller->escanearYAsignarImagenes();
                    break;
                    
                case 'limpiar':
                    $controller->limpiarImagenesHuerfanas();
                    break;
                    
                default:
                    http_response_code(400);
                    echo json_encode([
                        'status' => 'error',
                        'message' => 'Acción no válida. Use: escanear, limpiar'
                    ]);
                    break;
            }
            break;
            
        default:
            http_response_code(405);
            echo json_encode([
                'status' => 'error',
                'message' => 'Método no permitido'
            ]);
            break;
    }
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'Error interno del servidor: ' . $e->getMessage()
    ]);
}
?>

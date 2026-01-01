<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../controllers/BannerController.php';
require_once __DIR__ . '/../../utils/Response.php';
require_once __DIR__ . '/../../utils/Auth.php';

if($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
    Response::methodNotAllowed();
}
if(!isset($_GET['id'])) {
    Response::error('ID de banner no proporcionado');
}

try {
    // Requiere admin
    require_admin();
    $controller = new BannerController();
    $controller->eliminar($_GET['id']);
} catch (Exception $e) {
    Response::serverError($e->getMessage());
}
?>


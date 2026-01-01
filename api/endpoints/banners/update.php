<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../controllers/BannerController.php';
require_once __DIR__ . '/../../utils/Response.php';
require_once __DIR__ . '/../../utils/Auth.php';

if($_SERVER['REQUEST_METHOD'] !== 'PUT') {
    Response::methodNotAllowed();
}
if(!isset($_GET['id'])) {
    Response::error('ID de banner no proporcionado');
}

try {
    // Requiere admin
    require_admin();

    $data = json_decode(file_get_contents("php://input"));
    if (!$data) {
        Response::error('Datos JSON inválidos');
    }
    $controller = new BannerController();
    $controller->actualizar($_GET['id'], $data);
} catch (Exception $e) {
    Response::serverError($e->getMessage());
}
?>


<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../controllers/BannerController.php';
require_once __DIR__ . '/../../utils/Response.php';
require_once __DIR__ . '/../../utils/Auth.php';

if($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::methodNotAllowed();
}

try {
    // Requiere admin
    require_admin();

    $data = json_decode(file_get_contents("php://input"));
    if (!$data) {
        Response::error('Datos JSON inválidos');
    }

    $controller = new BannerController();
    $controller->crear($data);
} catch (Exception $e) {
    Response::serverError($e->getMessage());
}
?>


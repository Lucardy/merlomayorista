<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../controllers/BannerController.php';
require_once __DIR__ . '/../../utils/Response.php';

if($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::methodNotAllowed();
}

try {
    $controller = new BannerController();
    $soloActivos = !isset($_GET['all']) || $_GET['all'] !== '1';
    $controller->listar($soloActivos);
} catch (Exception $e) {
    Response::serverError($e->getMessage());
}
?>


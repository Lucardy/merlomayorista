<?php
// Subida de imagen para banners -> guarda en uploads/banners
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../utils/ImageHandler.php';
require_once __DIR__ . '/../../utils/Response.php';

header('Content-Type: application/json');

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        Response::methodNotAllowed();
    }

    if (!isset($_FILES['imagen'])) {
        Response::error('No se ha enviado ninguna imagen');
    }

    $dir = __DIR__ . '/../../uploads/banners';
    if (!file_exists($dir) && !mkdir($dir, 0777, true)) {
        Response::error('No se pudo crear el directorio de banners');
    }
    if (!is_writable($dir)) {
        Response::error('El directorio de banners no tiene permisos de escritura');
    }

    $imageHandler = new ImageHandler($dir, 'banners');
    $imagePath = $imageHandler->uploadImage($_FILES['imagen']);

    Response::success([
        'ruta' => $imagePath,
        'nombre_archivo' => $_FILES['imagen']['name']
    ], 'Imagen subida exitosamente');
} catch (Exception $e) {
    Response::serverError($e->getMessage());
}
?>


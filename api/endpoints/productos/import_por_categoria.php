<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../controllers/ImportProductosPorCategoriaController.php';
require_once __DIR__ . '/../../utils/Response.php';

header('Content-Type: application/json');

try {
    // Verificar que sea una petición POST
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        Response::methodNotAllowed('Solo se permite POST');
        exit;
    }

    // Verificar que se haya subido un archivo
    if (!isset($_FILES['archivo']) || $_FILES['archivo']['error'] !== UPLOAD_ERR_OK) {
        Response::badRequest('No se ha subido ningún archivo o hay un error en la subida');
        exit;
    }

    // Verificar que se haya enviado la categoría
    if (!isset($_POST['categoria_id']) || empty($_POST['categoria_id'])) {
        Response::badRequest('Debe seleccionar una categoría para los productos');
        exit;
    }

    $archivo = $_FILES['archivo'];
    $categoriaId = intval($_POST['categoria_id']);
    $duplicadosAccion = $_POST['duplicados_accion'] ?? 'actualizar';
    
    // Debug logging
    error_log("Endpoint: Archivo recibido: " . $archivo['name']);
    error_log("Endpoint: Categoría ID: " . $categoriaId);
    error_log("Endpoint: Duplicados acción: " . $duplicadosAccion);
    error_log("Endpoint: POST completo: " . print_r($_POST, true));
    
    // Validar el archivo
    $extension = strtolower(pathinfo($archivo['name'], PATHINFO_EXTENSION));
    $extensionesPermitidas = ['xlsx', 'xls', 'csv'];
    
    if (!in_array($extension, $extensionesPermitidas)) {
        Response::badRequest('Formato de archivo no permitido. Use: ' . implode(', ', $extensionesPermitidas));
        exit;
    }

    // Verificar tamaño del archivo (máximo 10MB)
    if ($archivo['size'] > 10 * 1024 * 1024) {
        Response::badRequest('El archivo es demasiado grande. Máximo 10MB');
        exit;
    }

    // Crear directorio de uploads si no existe
    $uploadDir = __DIR__ . '/../../uploads/imports/';
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0755, true);
    }

    // Generar nombre único para el archivo
    $nombreArchivo = uniqid() . '_' . time() . '.' . $extension;
    $rutaArchivo = $uploadDir . $nombreArchivo;

    // Mover el archivo subido
    if (!move_uploaded_file($archivo['tmp_name'], $rutaArchivo)) {
        Response::serverError('Error al guardar el archivo');
        exit;
    }

    // Procesar la importación
            $controller = new ImportProductosPorCategoriaController();
    $controller->importarProductos($rutaArchivo, $categoriaId, $duplicadosAccion);

    // Limpiar el archivo después de procesarlo
    unlink($rutaArchivo);

} catch (Exception $e) {
    Response::serverError('Error en la importación: ' . $e->getMessage());
}
?>

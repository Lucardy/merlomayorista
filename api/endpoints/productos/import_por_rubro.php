<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../vendor/autoload.php';
require_once __DIR__ . '/../../controllers/ImportProductosPorRubroController.php';
require_once __DIR__ . '/../../utils/Response.php';

header('Content-Type: application/json');

try {
    // Evitar que warnings/notice salgan como HTML y rompan el JSON
    ini_set('display_errors', '0');
    set_error_handler(function ($severity, $message, $file, $line) {
        throw new ErrorException($message, 0, $severity, $file, $line);
    });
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

    // Verificar que se haya enviado la familia
    if (!isset($_POST['familia_id']) || empty($_POST['familia_id'])) {
        Response::badRequest('Debe seleccionar una familia para los productos');
        exit;
    }

    $archivo = $_FILES['archivo'];
    $familiaId = intval($_POST['familia_id']);
    $rubroId = isset($_POST['rubro_id']) && !empty($_POST['rubro_id']) ? intval($_POST['rubro_id']) : null;
    $duplicadosAccion = $_POST['duplicados_accion'] ?? 'actualizar';
    
    // Debug logging
    error_log("Endpoint Import por Rubro: Archivo recibido: " . $archivo['name']);
    error_log("Endpoint Import por Rubro: Familia ID: " . $familiaId);
    error_log("Endpoint Import por Rubro: Rubro ID: " . ($rubroId ?? 'null'));
    error_log("Endpoint Import por Rubro: Duplicados acción: " . $duplicadosAccion);
    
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
    $controller = new ImportProductosPorRubroController();
    $controller->importarProductos($rutaArchivo, $familiaId, $rubroId, $duplicadosAccion);

    // Limpiar el archivo después de procesarlo
    if (file_exists($rutaArchivo)) {
        unlink($rutaArchivo);
    }

} catch (Exception $e) {
    Response::serverError('Error en la importación: ' . $e->getMessage());
}
?>

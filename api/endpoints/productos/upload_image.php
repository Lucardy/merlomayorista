<?php
// Activar el logging de errores
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/../../logs/php-error.log');
error_reporting(E_ALL);

// Configurar el manejador de errores
function handleError($errno, $errstr, $errfile, $errline) {
    error_log("Error [$errno] $errstr en $errfile:$errline");
    header('Content-Type: application/json');
    echo json_encode([
        'success' => false,
        'message' => 'Error interno del servidor',
        'debug' => [
            'error' => $errstr,
            'file' => $errfile,
            'line' => $errline,
            'type' => 'PHP Error'
        ]
    ]);
    exit;
}
set_error_handler('handleError');

// Configurar el manejador de excepciones
function handleException($e) {
    error_log("Exception: " . $e->getMessage() . " en " . $e->getFile() . ":" . $e->getLine());
    header('Content-Type: application/json');
    echo json_encode([
        'success' => false,
        'message' => 'Error interno del servidor',
        'debug' => [
            'error' => $e->getMessage(),
            'file' => $e->getFile(),
            'line' => $e->getLine(),
            'trace' => $e->getTraceAsString(),
            'type' => 'Exception'
        ]
    ]);
    exit;
}
set_exception_handler('handleException');

// Asegurarnos de que siempre devolvemos JSON
header('Content-Type: application/json');

try {
    require_once __DIR__ . '/../../config/cors.php';
    require_once __DIR__ . '/../../utils/ImageHandler.php';
    require_once __DIR__ . '/../../utils/Response.php';

    // Verificar que sea una petición POST
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        throw new Exception('Método no permitido');
    }

    // Verificar que se haya enviado un archivo
    if (!isset($_FILES['imagen'])) {
        throw new Exception('No se ha enviado ninguna imagen');
    }

    // Verificar que no haya errores en la subida
    if ($_FILES['imagen']['error'] !== UPLOAD_ERR_OK) {
        $error = match($_FILES['imagen']['error']) {
            UPLOAD_ERR_INI_SIZE => 'El archivo excede el tamaño máximo permitido por PHP (máximo 1MB)',
            UPLOAD_ERR_FORM_SIZE => 'El archivo excede el tamaño máximo permitido por el formulario (máximo 1MB)',
            UPLOAD_ERR_PARTIAL => 'El archivo solo se subió parcialmente',
            UPLOAD_ERR_NO_FILE => 'No se subió ningún archivo',
            UPLOAD_ERR_NO_TMP_DIR => 'Falta la carpeta temporal',
            UPLOAD_ERR_CANT_WRITE => 'No se pudo escribir el archivo en el disco',
            UPLOAD_ERR_EXTENSION => 'Una extensión de PHP detuvo la subida del archivo',
            default => 'Error desconocido al subir el archivo'
        };
        throw new Exception($error);
    }

    // Verificar que el directorio de uploads existe y tiene permisos
    $uploadDir = __DIR__ . '/../../uploads';
    if (!file_exists($uploadDir)) {
        if (!mkdir($uploadDir, 0777, true)) {
            throw new Exception('No se pudo crear el directorio de uploads');
        }
    }
    
    // Verificar permisos de escritura (con workaround para Windows)
    if (PHP_OS === 'WINNT') {
        // En Windows, intentar crear un archivo de prueba en lugar de usar is_writable()
        $test_file = $uploadDir . '/test_write_' . uniqid() . '.tmp';
        $test_result = @file_put_contents($test_file, 'test');
        if ($test_result === false) {
            throw new Exception('El directorio de uploads no tiene permisos de escritura');
        }
        // Limpiar archivo de prueba
        @unlink($test_file);
    } else {
        // En sistemas Unix/Linux, usar is_writable()
        if (!is_writable($uploadDir)) {
            throw new Exception('El directorio de uploads no tiene permisos de escritura');
        }
    }

    // Procesar la imagen
    $imageHandler = new ImageHandler();
    $imagePath = $imageHandler->uploadImage($_FILES['imagen']);

    // Devolver la ruta de la imagen
    echo json_encode([
        'success' => true,
        'message' => 'Imagen subida exitosamente',
        'data' => [
            'ruta' => $imagePath,
            'nombre_archivo' => $_FILES['imagen']['name']
        ]
    ]);

} catch (Exception $e) {
    error_log("Error en upload_image.php: " . $e->getMessage());
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage(),
        'debug' => [
            'error' => $e->getMessage(),
            'file' => $e->getFile(),
            'line' => $e->getLine(),
            'trace' => $e->getTraceAsString(),
            'type' => 'Exception',
            'server_info' => [
                'php_version' => PHP_VERSION,
                'upload_max_filesize' => ini_get('upload_max_filesize'),
                'post_max_size' => ini_get('post_max_size'),
                'memory_limit' => ini_get('memory_limit')
            ]
        ]
    ]);
}
?> 
<?php
// Configurar manejo de errores para capturar todos los errores
error_reporting(E_ALL);
ini_set('display_errors', 0);
ini_set('log_errors', 1);

// Función para manejar errores fatales
function handleFatalError() {
    $error = error_get_last();
    if ($error !== null && in_array($error['type'], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR])) {
        http_response_code(500);
        header('Content-Type: application/json; charset=UTF-8');
        echo json_encode([
            'success' => false,
            'message' => 'Error interno del servidor: ' . $error['message'],
            'file' => $error['file'],
            'line' => $error['line']
        ]);
        exit();
    }
}

// Registrar la función para manejar errores fatales
register_shutdown_function('handleFatalError');

// Función para manejar errores de excepción
function handleException($exception) {
    error_log("Exception: " . $exception->getMessage() . " in " . $exception->getFile() . " on line " . $exception->getLine());
    http_response_code(500);
    header('Content-Type: application/json; charset=UTF-8');
    echo json_encode([
        'success' => false,
        'message' => 'Error en la importación: ' . $exception->getMessage()
    ]);
    exit();
}

// Registrar el manejador de excepciones
set_exception_handler('handleException');

// Configurar CORS manualmente
header('Content-Type: application/json; charset=UTF-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Manejar preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        // Verificar si se recibió un archivo
        if (!isset($_FILES['archivo']) || $_FILES['archivo']['error'] !== UPLOAD_ERR_OK) {
            throw new Exception('No se recibió ningún archivo o hubo un error en la carga');
        }

        $archivo = $_FILES['archivo'];
        $duplicadosAccion = $_POST['duplicados_accion'] ?? 'actualizar';

        // Validar el archivo
        $extension = strtolower(pathinfo($archivo['name'], PATHINFO_EXTENSION));
        if (!in_array($extension, ['xlsx', 'xls'])) {
            throw new Exception('Solo se permiten archivos Excel (.xlsx, .xls)');
        }

        // Crear directorio de uploads si no existe
        $uploadDir = __DIR__ . '/../../uploads/imports/';
        if (!is_dir($uploadDir)) {
            if (!mkdir($uploadDir, 0777, true)) {
                throw new Exception('No se pudo crear el directorio de uploads');
            }
        }

        // Generar nombre único para el archivo
        $nombreArchivo = 'import_estructura_simplificada_' . date('Y-m-d_H-i-s') . '_' . uniqid() . '.' . $extension;
        $rutaArchivo = $uploadDir . $nombreArchivo;

        // Mover el archivo subido
        if (!move_uploaded_file($archivo['tmp_name'], $rutaArchivo)) {
            throw new Exception('Error al guardar el archivo en el servidor');
        }

        // Incluir los archivos necesarios
        require_once __DIR__ . '/../../controllers/ImportProductosSinSubrubrosController.php';
        require_once __DIR__ . '/../../config/config.php';

        // Procesar la importación
        $importController = new ImportProductosSinSubrubrosController();
        $importController->importarProductosSinSubrubros($rutaArchivo, $duplicadosAccion);

        // Limpiar archivo temporal
        if (file_exists($rutaArchivo)) {
            unlink($rutaArchivo);
        }

    } catch (Exception $e) {
        error_log("Error en import_estructura_simplificada.php: " . $e->getMessage());
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'message' => 'Error en la importación: ' . $e->getMessage()
        ]);
    } catch (Error $e) {
        error_log("Error fatal en import_estructura_simplificada.php: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Error interno del servidor: ' . $e->getMessage()
        ]);
    }
} else {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Método no permitido'
    ]);
}
?>

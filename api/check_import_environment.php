<?php
// Verificar el entorno de importación
error_reporting(E_ALL);
ini_set('display_errors', 1);
header('Content-Type: application/json; charset=UTF-8');

$checks = [];

// 1. Verificar archivos necesarios
$files_to_check = [
    'controllers/ImportProductosConEstructuraController.php',
    'config/database.php',
    'config/config.php',
    'utils/Response.php',
    'vendor/autoload.php'
];

foreach ($files_to_check as $file) {
    $full_path = __DIR__ . '/' . $file;
    $checks['files'][$file] = file_exists($full_path);
}

// 2. Verificar librerías
if (file_exists(__DIR__ . '/vendor/autoload.php')) {
    require_once __DIR__ . '/vendor/autoload.php';
    $checks['libraries']['phpspreadsheet'] = class_exists('\PhpOffice\PhpSpreadsheet\IOFactory');
} else {
    $checks['libraries']['phpspreadsheet'] = false;
}

// 3. Verificar conexión a la base de datos
try {
    require_once __DIR__ . '/config/config.php';
    require_once __DIR__ . '/config/database.php';
    
    $database = new Database();
    $db = $database->getConnection();
    
    $checks['database']['connection'] = $db !== null;
    
    if ($db) {
        // Verificar tablas
        $tables = ['productos', 'categorias'];
        foreach ($tables as $table) {
            $stmt = $db->prepare("SHOW TABLES LIKE ?");
            $stmt->execute([$table]);
            $checks['database']['tables'][$table] = $stmt->rowCount() > 0;
        }
    }
} catch (Exception $e) {
    $checks['database']['connection'] = false;
    $checks['database']['error'] = $e->getMessage();
}

// 4. Verificar directorios
$upload_dirs = [
    'uploads',
    'uploads/imports',
    'uploads/productos',
    'uploads/temp'
];

foreach ($upload_dirs as $dir) {
    $full_path = __DIR__ . '/' . $dir;
    $checks['directories'][$dir] = [
        'exists' => is_dir($full_path),
        'writable' => is_dir($full_path) ? is_writable($full_path) : false
    ];
}

// 5. Verificar configuración de PHP
$checks['php_config'] = [
    'upload_max_filesize' => ini_get('upload_max_filesize'),
    'post_max_size' => ini_get('post_max_size'),
    'max_execution_time' => ini_get('max_execution_time'),
    'memory_limit' => ini_get('memory_limit'),
    'error_reporting' => error_reporting(),
    'display_errors' => ini_get('display_errors')
];

// 6. Verificar que el endpoint funciona
$checks['endpoint_test'] = [
    'url' => 'endpoints/productos/import_con_estructura.php',
    'exists' => file_exists(__DIR__ . '/endpoints/productos/import_con_estructura.php')
];

// Determinar si todo está bien
$all_ok = true;
$issues = [];

foreach ($checks['files'] as $file => $exists) {
    if (!$exists) {
        $all_ok = false;
        $issues[] = "Archivo faltante: $file";
    }
}

if (!$checks['libraries']['phpspreadsheet']) {
    $all_ok = false;
    $issues[] = "Librería PhpSpreadsheet no disponible";
}

if (!$checks['database']['connection']) {
    $all_ok = false;
    $issues[] = "Error de conexión a la base de datos";
}

foreach ($checks['directories'] as $dir => $info) {
    if (!$info['exists']) {
        $all_ok = false;
        $issues[] = "Directorio faltante: $dir";
    } elseif (!$info['writable']) {
        $all_ok = false;
        $issues[] = "Directorio no escribible: $dir";
    }
}

$response = [
    'success' => $all_ok,
    'checks' => $checks,
    'issues' => $issues,
    'timestamp' => date('Y-m-d H:i:s')
];

echo json_encode($response, JSON_PRETTY_PRINT);
?>


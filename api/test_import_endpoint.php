<?php
// Archivo de prueba para verificar el endpoint de importación
error_reporting(E_ALL);
ini_set('display_errors', 1);

echo "<h1>Prueba del Endpoint de Importación</h1>";

// Verificar que los archivos necesarios existen
$files_to_check = [
    'controllers/ImportProductosConEstructuraController.php',
    'config/database.php',
    'config/config.php',
    'utils/Response.php',
    'vendor/autoload.php'
];

echo "<h2>Verificando archivos necesarios:</h2>";
foreach ($files_to_check as $file) {
    $full_path = __DIR__ . '/' . $file;
    if (file_exists($full_path)) {
        echo "✅ $file - Existe<br>";
    } else {
        echo "❌ $file - NO EXISTE<br>";
    }
}

// Verificar que PhpSpreadsheet está disponible
echo "<h2>Verificando librerías:</h2>";
if (file_exists(__DIR__ . '/vendor/autoload.php')) {
    require_once __DIR__ . '/vendor/autoload.php';
    
    if (class_exists('\PhpOffice\PhpSpreadsheet\IOFactory')) {
        echo "✅ PhpSpreadsheet está disponible<br>";
    } else {
        echo "❌ PhpSpreadsheet NO está disponible<br>";
    }
} else {
    echo "❌ vendor/autoload.php no existe<br>";
}

// Verificar conexión a la base de datos
echo "<h2>Verificando conexión a la base de datos:</h2>";
try {
    require_once __DIR__ . '/config/config.php';
    require_once __DIR__ . '/config/database.php';
    
    $database = new Database();
    $db = $database->getConnection();
    
    if ($db) {
        echo "✅ Conexión a la base de datos exitosa<br>";
        
        // Verificar que las tablas necesarias existen
        $tables = ['productos', 'categorias'];
        foreach ($tables as $table) {
            $stmt = $db->prepare("SHOW TABLES LIKE ?");
            $stmt->execute([$table]);
            if ($stmt->rowCount() > 0) {
                echo "✅ Tabla '$table' existe<br>";
            } else {
                echo "❌ Tabla '$table' NO existe<br>";
            }
        }
    } else {
        echo "❌ No se pudo conectar a la base de datos<br>";
    }
} catch (Exception $e) {
    echo "❌ Error de conexión: " . $e->getMessage() . "<br>";
}

// Verificar directorios de uploads
echo "<h2>Verificando directorios:</h2>";
$upload_dirs = [
    'uploads',
    'uploads/imports',
    'uploads/productos',
    'uploads/temp'
];

foreach ($upload_dirs as $dir) {
    $full_path = __DIR__ . '/' . $dir;
    if (is_dir($full_path)) {
        echo "✅ $dir - Existe y es directorio<br>";
        if (is_writable($full_path)) {
            echo "✅ $dir - Es escribible<br>";
        } else {
            echo "❌ $dir - NO es escribible<br>";
        }
    } else {
        echo "❌ $dir - NO existe<br>";
    }
}

// Verificar permisos de PHP
echo "<h2>Verificando configuración de PHP:</h2>";
echo "upload_max_filesize: " . ini_get('upload_max_filesize') . "<br>";
echo "post_max_size: " . ini_get('post_max_size') . "<br>";
echo "max_execution_time: " . ini_get('max_execution_time') . "<br>";
echo "memory_limit: " . ini_get('memory_limit') . "<br>";

echo "<h2>Prueba completada</h2>";
?>


<?php
require_once __DIR__ . '/config/cors.php';
require_once __DIR__ . '/controllers/ImportProductosPorCategoriaController.php';
require_once __DIR__ . '/utils/Response.php';

header('Content-Type: application/json');

try {
    // Crear un archivo de prueba simple
    $testData = [
        ['codigo', 'descripcion', 'precio'],
        ['9999', 'Producto Test 1', '$100.00'],
        ['9998', 'Producto Test 2', '$200.00']
    ];
    
    // Crear archivo CSV temporal
    $tempFile = __DIR__ . '/uploads/imports/test_' . time() . '.csv';
    $uploadDir = dirname($tempFile);
    
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0777, true);
    }
    
    $handle = fopen($tempFile, 'w');
    foreach ($testData as $row) {
        fputcsv($handle, $row);
    }
    fclose($handle);
    
    echo json_encode([
        'archivo_creado' => $tempFile,
        'tamaño' => filesize($tempFile),
        'contenido' => file_get_contents($tempFile)
    ], JSON_PRETTY_PRINT);
    
    // Probar la importación
    $controller = new ImportProductosPorCategoriaController();
    $controller->importarProductos($tempFile, 424, 'actualizar');
    
    // Limpiar archivo temporal
    unlink($tempFile);
    
} catch (Exception $e) {
    echo json_encode(['error' => $e->getMessage()], JSON_PRETTY_PRINT);
}
?>

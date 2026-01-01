<?php
require_once __DIR__ . '/config/cors.php';
require_once __DIR__ . '/controllers/ImportProductosPorCategoriaController.php';
require_once __DIR__ . '/utils/Response.php';

header('Content-Type: application/json');

try {
    // Simular exactamente los datos de tu Excel de hamburguesas
    $testData = [
        ['codigo', 'descripcion', 'precio'],
        ['4973', 'HAMBURGUESA 214 2 U (30 UXB)', '$1930.90'],
        ['4974', 'HAMBURGUESA 214 4 U CLASICA (24XB)', '$3815.28'],
        ['4975', 'HAMBURGUESA CHAMPION 2 U (30XB)', '$1012.34'],
        ['4976', 'HAMBURGUESA CHAMPION 4 U (24XB)', '$2084.47'],
        ['4977', 'HAMBURGUESA ESPECIAL 2 U (30XB)', '$1200.00']
    ];
    
    // Crear archivo CSV temporal
    $tempFile = __DIR__ . '/uploads/imports/test_exacto_' . time() . '.csv';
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
        'contenido' => file_get_contents($tempFile),
        'iniciando_importacion' => true
    ], JSON_PRETTY_PRINT);
    
    echo "\n\n=== INICIANDO IMPORTACIÓN EXACTA ===\n\n";
    
    // Probar la importación con la categoría 424 (como en producción)
    $controller = new ImportProductosPorCategoriaController();
    $controller->importarProductos($tempFile, 424, 'actualizar');
    
    // Limpiar archivo temporal
    unlink($tempFile);
    
} catch (Exception $e) {
    echo json_encode(['error' => $e->getMessage()], JSON_PRETTY_PRINT);
}
?>

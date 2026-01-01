<?php
require_once __DIR__ . '/config/cors.php';

header('Content-Type: application/json');

try {
    $logFile = __DIR__ . '/logs/import_debug.log';
    
    if (!file_exists($logFile)) {
        echo json_encode(['error' => 'Archivo de log no encontrado: ' . $logFile], JSON_PRETTY_PRINT);
        exit;
    }
    
    $logs = file_get_contents($logFile);
    $logLines = explode("\n", $logs);
    
    // Obtener las últimas 50 líneas
    $ultimasLineas = array_slice($logLines, -50);
    
    echo json_encode([
        'archivo_log' => $logFile,
        'tamaño_archivo' => filesize($logFile),
        'total_lineas' => count($logLines),
        'ultimas_50_lineas' => $ultimasLineas,
        'contenido_completo' => $logs
    ], JSON_PRETTY_PRINT);
    
} catch (Exception $e) {
    echo json_encode(['error' => $e->getMessage()], JSON_PRETTY_PRINT);
}
?>

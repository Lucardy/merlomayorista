<?php
require_once __DIR__ . '/config/cors.php';
require_once __DIR__ . '/controllers/ImportProductosPorCategoriaController.php';

header('Content-Type: application/json');

try {
    // Simular exactamente las filas que están fallando
    $filasTest = [
        // Fila 2 (que no procesa nada)
        ['CONGELADOS', '', '', '', '', ''],
        
        // Fila 3 (que SÍ funciona)
        ['4973', 'HAMBURGUESA 214 2 U (30 UXB)', '$1930.90', '', '', ''],
        
        // Fila 4 (que NO funciona en producción)
        ['647', 'HAMBURGUESA 214 4 U CLASICA (24XB)', '$3815.28', '', '', ''],
        
        // Fila 5 (que NO funciona en producción)
        ['650', 'HAMBURGUESA CHAMPION 2 U (30XB)', '$1012.34', '', '', ''],
        
        // Fila 6 (que NO funciona en producción)
        ['649', 'HAMBURGUESA CHAMPION 4 U (24XB)', '$2084.47', '', '', '']
    ];
    
    $controller = new ImportProductosPorCategoriaController();
    
    // Usar reflexión para acceder a métodos privados
    $reflection = new ReflectionClass($controller);
    $detectarGruposMethod = $reflection->getMethod('detectarGruposProductos');
    $detectarGruposMethod->setAccessible(true);
    
    $esCodigoMethod = $reflection->getMethod('esCodigoProducto');
    $esCodigoMethod->setAccessible(true);
    
    $resultados = [];
    
    foreach ($filasTest as $index => $fila) {
        $resultado = [
            'fila' => $index + 1,
            'datos' => $fila,
            'grupos_detectados' => [],
            'analisis_columnas' => []
        ];
        
        // Analizar cada columna
        for ($i = 0; $i < count($fila); $i++) {
            $valor = trim($fila[$i] ?? '');
            $esCodigo = $esCodigoMethod->invoke($controller, $valor);
            
            $resultado['analisis_columnas'][] = [
                'columna' => $i,
                'valor' => $valor,
                'es_codigo_producto' => $esCodigo
            ];
        }
        
        // Detectar grupos
        $grupos = $detectarGruposMethod->invoke($controller, $fila);
        $resultado['grupos_detectados'] = $grupos;
        
        $resultados[] = $resultado;
    }
    
    echo json_encode($resultados, JSON_PRETTY_PRINT);
    
} catch (Exception $e) {
    echo json_encode(['error' => $e->getMessage(), 'trace' => $e->getTraceAsString()], JSON_PRETTY_PRINT);
}
?>

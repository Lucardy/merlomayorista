<?php
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/config/constants.php';

header('Content-Type: application/json');

try {
    $database = new Database();
    $db = $database->getConnection();
    
    $diagnostico = [
        'timestamp' => date('Y-m-d H:i:s'),
        'entorno' => ENVIRONMENT,
        'test_insercion_detallado' => [],
        'productos_existentes_categoria_424' => [],
        'ultimos_productos_creados' => []
    ];
    
    // Obtener productos existentes en categoría 424
    $stmt = $db->prepare("SELECT id, codigo, nombre, estado, created_at FROM " . TABLE_PRODUCTOS . " WHERE categoria_id = ? ORDER BY created_at DESC LIMIT 10");
    $stmt->execute([424]);
    $diagnostico['productos_existentes_categoria_424'] = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Test de inserción detallado
    $testCodigos = ['DIAG_' . time() . '_1', 'DIAG_' . time() . '_2', 'DIAG_' . time() . '_3'];
    
    foreach ($testCodigos as $index => $codigo) {
        $startTime = microtime(true);
        
        try {
            $stmt = $db->prepare("INSERT INTO " . TABLE_PRODUCTOS . " (codigo, nombre, descripcion, precio, categoria_id, estado, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())");
            $result = $stmt->execute([$codigo, "Diagnóstico Product $index", "Diagnóstico Description $index", "100.00", 424, ESTADO_ACTIVO]);
            
            $endTime = microtime(true);
            $executionTime = round(($endTime - $startTime) * 1000, 2);
            
            if ($result) {
                $newId = $db->lastInsertId();
                $diagnostico['test_insercion_detallado'][] = [
                    'codigo' => $codigo,
                    'resultado' => 'OK',
                    'id' => $newId,
                    'filas_afectadas' => $stmt->rowCount(),
                    'tiempo_ejecucion_ms' => $executionTime,
                    'error_info' => null
                ];
                
                // Verificar que el producto se insertó correctamente
                $stmt2 = $db->prepare("SELECT id, codigo, nombre, estado FROM " . TABLE_PRODUCTOS . " WHERE id = ?");
                $stmt2->execute([$newId]);
                $productoVerificado = $stmt2->fetch(PDO::FETCH_ASSOC);
                
                $diagnostico['test_insercion_detallado'][count($diagnostico['test_insercion_detallado']) - 1]['verificacion'] = $productoVerificado;
                
            } else {
                $diagnostico['test_insercion_detallado'][] = [
                    'codigo' => $codigo,
                    'resultado' => 'ERROR',
                    'filas_afectadas' => $stmt->rowCount(),
                    'tiempo_ejecucion_ms' => $executionTime,
                    'error_info' => $stmt->errorInfo()
                ];
            }
        } catch (Exception $e) {
            $endTime = microtime(true);
            $executionTime = round(($endTime - $startTime) * 1000, 2);
            
            $diagnostico['test_insercion_detallado'][] = [
                'codigo' => $codigo,
                'resultado' => 'EXCEPTION',
                'tiempo_ejecucion_ms' => $executionTime,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ];
        }
    }
    
    // Obtener los últimos productos creados (incluyendo los de prueba)
    $stmt = $db->query("SELECT id, codigo, nombre, categoria_id, estado, created_at FROM " . TABLE_PRODUCTOS . " ORDER BY created_at DESC LIMIT 5");
    $diagnostico['ultimos_productos_creados'] = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Limpiar productos de prueba
    foreach ($testCodigos as $codigo) {
        $stmt = $db->prepare("DELETE FROM " . TABLE_PRODUCTOS . " WHERE codigo = ?");
        $stmt->execute([$codigo]);
    }
    
    // Verificar configuración de la base de datos
    $stmt = $db->query("SELECT @@autocommit, @@transaction_isolation, @@innodb_lock_wait_timeout, @@max_connections");
    $config = $stmt->fetch(PDO::FETCH_ASSOC);
    $diagnostico['configuracion_db'] = $config;
    
    // Verificar si hay restricciones en la tabla
    $stmt = $db->query("SHOW CREATE TABLE " . TABLE_PRODUCTOS);
    $createTable = $stmt->fetch(PDO::FETCH_ASSOC);
    $diagnostico['create_table'] = $createTable['Create Table'];
    
    echo json_encode($diagnostico, JSON_PRETTY_PRINT);
    
} catch (Exception $e) {
    echo json_encode(['error' => $e->getMessage(), 'trace' => $e->getTraceAsString()], JSON_PRETTY_PRINT);
}
?>

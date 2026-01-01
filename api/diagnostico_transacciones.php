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
        'test_transacciones' => [],
        'configuracion_db' => [],
        'test_insercion_multiple' => []
    ];
    
    // Verificar configuración de la base de datos
    $stmt = $db->query("SELECT @@autocommit, @@transaction_isolation, @@innodb_lock_wait_timeout");
    $config = $stmt->fetch(PDO::FETCH_ASSOC);
    $diagnostico['configuracion_db'] = $config;
    
    // Test de transacciones
    $testCodigos = ['TEST_TX_' . time() . '_1', 'TEST_TX_' . time() . '_2', 'TEST_TX_' . time() . '_3'];
    
    try {
        // Iniciar transacción
        $db->beginTransaction();
        $diagnostico['test_transacciones'][] = ['accion' => 'Transacción iniciada', 'resultado' => 'OK'];
        
        foreach ($testCodigos as $index => $codigo) {
            $stmt = $db->prepare("INSERT INTO " . TABLE_PRODUCTOS . " (codigo, nombre, descripcion, precio, categoria_id, estado, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())");
            $result = $stmt->execute([$codigo, "Test TX Product $index", "Test TX Description $index", "100.00", 424, ESTADO_ACTIVO]);
            
            if ($result) {
                $diagnostico['test_transacciones'][] = [
                    'accion' => "Insertar producto $index",
                    'resultado' => 'OK',
                    'id' => $db->lastInsertId(),
                    'filas_afectadas' => $stmt->rowCount()
                ];
            } else {
                $diagnostico['test_transacciones'][] = [
                    'accion' => "Insertar producto $index",
                    'resultado' => 'ERROR',
                    'error' => $stmt->errorInfo()
                ];
            }
        }
        
        // Confirmar transacción
        $db->commit();
        $diagnostico['test_transacciones'][] = ['accion' => 'Transacción confirmada', 'resultado' => 'OK'];
        
        // Verificar que los productos se insertaron
        $stmt = $db->prepare("SELECT id, codigo, nombre FROM " . TABLE_PRODUCTOS . " WHERE codigo LIKE ? ORDER BY id DESC LIMIT 3");
        $stmt->execute(['TEST_TX_' . time() . '_%']);
        $productosInsertados = $stmt->fetchAll(PDO::FETCH_ASSOC);
        $diagnostico['test_transacciones'][] = [
            'accion' => 'Verificar productos insertados',
            'resultado' => 'OK',
            'productos' => $productosInsertados
        ];
        
        // Limpiar productos de prueba
        foreach ($testCodigos as $codigo) {
            $stmt = $db->prepare("DELETE FROM " . TABLE_PRODUCTOS . " WHERE codigo = ?");
            $stmt->execute([$codigo]);
        }
        
    } catch (Exception $e) {
        $db->rollBack();
        $diagnostico['test_transacciones'][] = [
            'accion' => 'Error en transacción',
            'resultado' => 'ERROR',
            'error' => $e->getMessage()
        ];
    }
    
    // Test de inserción múltiple sin transacciones
    $testCodigos2 = ['TEST_NO_TX_' . time() . '_1', 'TEST_NO_TX_' . time() . '_2', 'TEST_NO_TX_' . time() . '_3'];
    
    foreach ($testCodigos2 as $index => $codigo) {
        try {
            $stmt = $db->prepare("INSERT INTO " . TABLE_PRODUCTOS . " (codigo, nombre, descripcion, precio, categoria_id, estado, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())");
            $result = $stmt->execute([$codigo, "Test No TX Product $index", "Test No TX Description $index", "100.00", 424, ESTADO_ACTIVO]);
            
            if ($result) {
                $diagnostico['test_insercion_multiple'][] = [
                    'codigo' => $codigo,
                    'resultado' => 'OK',
                    'id' => $db->lastInsertId(),
                    'filas_afectadas' => $stmt->rowCount()
                ];
            } else {
                $diagnostico['test_insercion_multiple'][] = [
                    'codigo' => $codigo,
                    'resultado' => 'ERROR',
                    'error' => $stmt->errorInfo()
                ];
            }
        } catch (Exception $e) {
            $diagnostico['test_insercion_multiple'][] = [
                'codigo' => $codigo,
                'resultado' => 'EXCEPTION',
                'error' => $e->getMessage()
            ];
        }
    }
    
    // Limpiar productos de prueba
    foreach ($testCodigos2 as $codigo) {
        $stmt = $db->prepare("DELETE FROM " . TABLE_PRODUCTOS . " WHERE codigo = ?");
        $stmt->execute([$codigo]);
    }
    
    // Verificar configuración de PHP
    $diagnostico['php_config'] = [
        'max_execution_time' => ini_get('max_execution_time'),
        'memory_limit' => ini_get('memory_limit'),
        'pdo_mysql' => extension_loaded('pdo_mysql'),
        'pdo' => extension_loaded('pdo')
    ];
    
    echo json_encode($diagnostico, JSON_PRETTY_PRINT);
    
} catch (Exception $e) {
    echo json_encode(['error' => $e->getMessage()], JSON_PRETTY_PRINT);
}
?>

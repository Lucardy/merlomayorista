<?php
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/config/constants.php';

header('Content-Type: application/json');

try {
    $database = new Database();
    $db = $database->getConnection();
    
    $diagnostico = [
        'timestamp' => date('Y-m-d H:i:s'),
        'constraints_productos' => [],
        'indices_productos' => [],
        'test_insercion_multiple' => [],
        'productos_por_codigo' => []
    ];
    
    // Verificar constraints de la tabla productos
    $stmt = $db->query("SHOW CREATE TABLE " . TABLE_PRODUCTOS);
    $createTable = $stmt->fetch(PDO::FETCH_ASSOC);
    $diagnostico['create_table'] = $createTable['Create Table'];
    
    // Verificar índices
    $stmt = $db->query("SHOW INDEX FROM " . TABLE_PRODUCTOS);
    $indices = $stmt->fetchAll(PDO::FETCH_ASSOC);
    $diagnostico['indices_productos'] = $indices;
    
    // Verificar si hay productos con códigos duplicados
    $stmt = $db->query("SELECT codigo, COUNT(*) as cantidad FROM " . TABLE_PRODUCTOS . " GROUP BY codigo HAVING COUNT(*) > 1");
    $duplicados = $stmt->fetchAll(PDO::FETCH_ASSOC);
    $diagnostico['codigos_duplicados'] = $duplicados;
    
    // Test de inserción múltiple
    $testCodigos = ['TEST_' . time() . '_1', 'TEST_' . time() . '_2', 'TEST_' . time() . '_3'];
    
    foreach ($testCodigos as $index => $codigo) {
        try {
            $stmt = $db->prepare("INSERT INTO " . TABLE_PRODUCTOS . " (codigo, nombre, descripcion, precio, categoria_id, estado, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())");
            $result = $stmt->execute([$codigo, "Test Product $index", "Test Description $index", "100.00", 424, ESTADO_ACTIVO]);
            
            if ($result) {
                $diagnostico['test_insercion_multiple'][] = [
                    'codigo' => $codigo,
                    'resultado' => 'OK',
                    'id' => $db->lastInsertId()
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
    foreach ($testCodigos as $codigo) {
        $stmt = $db->prepare("DELETE FROM " . TABLE_PRODUCTOS . " WHERE codigo = ?");
        $stmt->execute([$codigo]);
    }
    
    // Verificar productos existentes en categoría 424
    $stmt = $db->prepare("SELECT id, codigo, nombre, estado FROM " . TABLE_PRODUCTOS . " WHERE categoria_id = ? ORDER BY created_at DESC LIMIT 10");
    $stmt->execute([424]);
    $diagnostico['productos_categoria_424'] = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Verificar configuración de PHP
    $diagnostico['php_config'] = [
        'max_execution_time' => ini_get('max_execution_time'),
        'memory_limit' => ini_get('memory_limit'),
        'post_max_size' => ini_get('post_max_size'),
        'upload_max_filesize' => ini_get('upload_max_filesize'),
        'max_input_vars' => ini_get('max_input_vars')
    ];
    
    echo json_encode($diagnostico, JSON_PRETTY_PRINT);
    
} catch (Exception $e) {
    echo json_encode(['error' => $e->getMessage()], JSON_PRETTY_PRINT);
}
?>

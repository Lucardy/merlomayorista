<?php
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/config/constants.php';

header('Content-Type: application/json');

try {
    $database = new Database();
    $db = $database->getConnection();
    
    $diagnostico = [
        'entorno' => ENVIRONMENT,
        'timestamp' => date('Y-m-d H:i:s'),
        'conexion_db' => 'OK',
        'permisos_escritura' => [],
        'tablas_existentes' => [],
        'ultimos_productos' => [],
        'categoria_424' => null,
        'logs_disponibles' => []
    ];
    
    // Verificar permisos de escritura
    $directorios = [
        __DIR__ . '/uploads/imports/',
        __DIR__ . '/logs/',
        __DIR__ . '/uploads/'
    ];
    
    foreach ($directorios as $dir) {
        if (!is_dir($dir)) {
            mkdir($dir, 0777, true);
        }
        $diagnostico['permisos_escritura'][$dir] = is_writable($dir) ? 'OK' : 'ERROR';
    }
    
    // Verificar tablas existentes
    $stmt = $db->query("SHOW TABLES");
    $tablas = $stmt->fetchAll(PDO::FETCH_COLUMN);
    $diagnostico['tablas_existentes'] = $tablas;
    
    // Verificar estructura de tabla productos
    $stmt = $db->query("DESCRIBE " . TABLE_PRODUCTOS);
    $estructura = $stmt->fetchAll(PDO::FETCH_ASSOC);
    $diagnostico['estructura_productos'] = $estructura;
    
    // Obtener últimos productos
    $stmt = $db->query("SELECT id, codigo, nombre, precio, categoria_id, estado, created_at FROM " . TABLE_PRODUCTOS . " ORDER BY created_at DESC LIMIT 5");
    $diagnostico['ultimos_productos'] = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Verificar categoría 424
    $stmt = $db->prepare("SELECT * FROM " . TABLE_CATEGORIAS . " WHERE id = ?");
    $stmt->execute([424]);
    $diagnostico['categoria_424'] = $stmt->fetch(PDO::FETCH_ASSOC);
    
    // Verificar productos en categoría 424
    $stmt = $db->prepare("SELECT COUNT(*) as total FROM " . TABLE_PRODUCTOS . " WHERE categoria_id = ?");
    $stmt->execute([424]);
    $diagnostico['productos_categoria_424'] = $stmt->fetch(PDO::FETCH_ASSOC);
    
    // Verificar logs disponibles
    $logDir = __DIR__ . '/logs/';
    if (is_dir($logDir)) {
        $logs = glob($logDir . '*.log');
        $diagnostico['logs_disponibles'] = array_map('basename', $logs);
    }
    
    // Verificar error log de PHP
    $diagnostico['php_error_log'] = ini_get('error_log');
    $diagnostico['log_errors'] = ini_get('log_errors');
    $diagnostico['display_errors'] = ini_get('display_errors');
    
    // Test de inserción simple
    try {
        $testCodigo = 'TEST_' . time();
        $stmt = $db->prepare("INSERT INTO " . TABLE_PRODUCTOS . " (codigo, nombre, descripcion, precio, categoria_id, estado, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())");
        $result = $stmt->execute([$testCodigo, 'Test Product', 'Test Description', '100.00', 424, ESTADO_ACTIVO]);
        
        if ($result) {
            $diagnostico['test_insercion'] = 'OK';
            // Eliminar el producto de prueba
            $stmt = $db->prepare("DELETE FROM " . TABLE_PRODUCTOS . " WHERE codigo = ?");
            $stmt->execute([$testCodigo]);
        } else {
            $diagnostico['test_insercion'] = 'ERROR';
        }
    } catch (Exception $e) {
        $diagnostico['test_insercion'] = 'ERROR: ' . $e->getMessage();
    }
    
    echo json_encode($diagnostico, JSON_PRETTY_PRINT);
    
} catch (Exception $e) {
    echo json_encode(['error' => $e->getMessage()], JSON_PRETTY_PRINT);
}
?>

<?php
// Script para verificar credenciales en la base de datos
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

require_once __DIR__ . '/config/database.php';

try {
    $database = new Database();
    $conn = $database->getConnection();
    
    if (!$conn) {
        echo json_encode([
            'status' => 'error',
            'message' => 'No se pudo conectar a la base de datos'
        ]);
        exit;
    }
    
    echo json_encode([
        'status' => 'success',
        'message' => 'Conexión a base de datos exitosa'
    ]);
    
    // Verificar tabla usuarios
    $stmt = $conn->query("SHOW TABLES LIKE 'usuarios'");
    $table_exists = $stmt->rowCount() > 0;
    
    echo json_encode([
        'status' => 'table_check',
        'usuarios_table_exists' => $table_exists
    ]);
    
    if ($table_exists) {
        // Obtener todos los usuarios
        $stmt = $conn->query("SELECT id, nombre, apellido, email, rol_id, activo FROM usuarios ORDER BY id");
        $usuarios = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        echo json_encode([
            'status' => 'usuarios_found',
            'count' => count($usuarios),
            'usuarios' => $usuarios
        ]);
        
        // Verificar específicamente el usuario admin
        $admin_email = 'admin@merlomayorista.com';
        $stmt = $conn->prepare("SELECT id, nombre, apellido, email, rol_id, activo, password FROM usuarios WHERE email = ?");
        $stmt->execute([$admin_email]);
        $admin_user = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($admin_user) {
            echo json_encode([
                'status' => 'admin_user_found',
                'user' => [
                    'id' => $admin_user['id'],
                    'nombre' => $admin_user['nombre'],
                    'apellido' => $admin_user['apellido'],
                    'email' => $admin_user['email'],
                    'rol_id' => $admin_user['rol_id'],
                    'activo' => $admin_user['activo'],
                    'password_hash' => substr($admin_user['password'], 0, 20) . '...' // Solo mostrar los primeros 20 caracteres
                ]
            ]);
            
            // Probar la contraseña
            $test_password = 'oscar123';
            $password_valid = password_verify($test_password, $admin_user['password']);
            
            echo json_encode([
                'status' => 'password_test',
                'test_password' => $test_password,
                'password_valid' => $password_valid,
                'password_hash_length' => strlen($admin_user['password'])
            ]);
            
            if (!$password_valid) {
                // Generar un nuevo hash para comparar
                $new_hash = password_hash($test_password, PASSWORD_DEFAULT);
                echo json_encode([
                    'status' => 'hash_comparison',
                    'current_hash_start' => substr($admin_user['password'], 0, 20),
                    'new_hash_start' => substr($new_hash, 0, 20),
                    'hash_algorithm' => password_get_info($admin_user['password'])['algoName'] ?? 'unknown'
                ]);
            }
        } else {
            echo json_encode([
                'status' => 'admin_user_not_found',
                'message' => 'No se encontró el usuario admin@merlomayorista.com'
            ]);
        }
    }
    
} catch (Exception $e) {
    echo json_encode([
        'status' => 'error',
        'message' => $e->getMessage(),
        'trace' => $e->getTraceAsString()
    ]);
}
?>

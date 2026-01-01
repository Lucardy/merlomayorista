<?php
// Script para actualizar credenciales en la base de datos del hosting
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
    
    // Credenciales a actualizar
    $admin_email = 'admin@merlomayorista.com';
    $admin_password = 'oscar123';
    $admin_password_hash = password_hash($admin_password, PASSWORD_DEFAULT);
    
    echo json_encode([
        'status' => 'updating_credentials',
        'email' => $admin_email,
        'password' => $admin_password,
        'hash_start' => substr($admin_password_hash, 0, 20) . '...'
    ]);
    
    // Verificar si el usuario existe
    $stmt = $conn->prepare("SELECT id FROM usuarios WHERE email = ?");
    $stmt->execute([$admin_email]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($user) {
        // Actualizar usuario existente
        $stmt = $conn->prepare("UPDATE usuarios SET password = ? WHERE email = ?");
        $result = $stmt->execute([$admin_password_hash, $admin_email]);
        
        if ($result) {
            echo json_encode([
                'status' => 'credentials_updated',
                'message' => 'Credenciales actualizadas exitosamente',
                'user_id' => $user['id']
            ]);
            
            // Verificar que se actualizó correctamente
            $stmt = $conn->prepare("SELECT id, nombre, apellido, email, rol_id, activo FROM usuarios WHERE email = ?");
            $stmt->execute([$admin_email]);
            $updated_user = $stmt->fetch(PDO::FETCH_ASSOC);
            
            echo json_encode([
                'status' => 'verification',
                'updated_user' => $updated_user
            ]);
            
            // Probar la nueva contraseña
            $stmt = $conn->prepare("SELECT password FROM usuarios WHERE email = ?");
            $stmt->execute([$admin_email]);
            $password_data = $stmt->fetch(PDO::FETCH_ASSOC);
            
            $password_valid = password_verify($admin_password, $password_data['password']);
            
            echo json_encode([
                'status' => 'password_test',
                'password_valid' => $password_valid,
                'test_password' => $admin_password
            ]);
            
        } else {
            echo json_encode([
                'status' => 'update_failed',
                'message' => 'No se pudo actualizar las credenciales'
            ]);
        }
    } else {
        // Crear nuevo usuario admin
        $stmt = $conn->prepare("INSERT INTO usuarios (nombre, apellido, email, password, rol_id, activo) VALUES (?, ?, ?, ?, ?, ?)");
        $result = $stmt->execute(['Admin', 'Sistema', $admin_email, $admin_password_hash, 1, 1]);
        
        if ($result) {
            $user_id = $conn->lastInsertId();
            echo json_encode([
                'status' => 'user_created',
                'message' => 'Usuario admin creado exitosamente',
                'user_id' => $user_id
            ]);
        } else {
            echo json_encode([
                'status' => 'creation_failed',
                'message' => 'No se pudo crear el usuario admin'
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

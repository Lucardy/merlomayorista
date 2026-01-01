<?php
// Versión de debug del endpoint de login
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');

// Habilitar reporte de errores
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Log de inicio
error_log("DEBUG: Iniciando login_debug.php");

try {
    // Verificar método
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        echo json_encode(['error' => 'Método no permitido']);
        exit;
    }

    // Obtener datos del body
    $json = file_get_contents('php://input');
    error_log("DEBUG: JSON recibido: " . $json);
    
    $data = json_decode($json, true);
    
    if (json_last_error() !== JSON_ERROR_NONE) {
        error_log("DEBUG: Error decodificando JSON: " . json_last_error_msg());
        http_response_code(400);
        echo json_encode(['error' => 'JSON inválido']);
        exit;
    }

    // Validar campos requeridos
    if (!isset($data['email']) || !isset($data['password'])) {
        error_log("DEBUG: Campos faltantes - email: " . (isset($data['email']) ? 'sí' : 'no') . ", password: " . (isset($data['password']) ? 'sí' : 'no'));
        http_response_code(422);
        echo json_encode(['error' => 'Email y password son requeridos']);
        exit;
    }

    error_log("DEBUG: Intentando login con email: " . $data['email']);

    // Cargar dependencias
    $base_path = __DIR__ . '/../../';
    
    if (!file_exists($base_path . 'config/Database.php')) {
        error_log("DEBUG: No se encuentra Database.php");
        http_response_code(500);
        echo json_encode(['error' => 'Error de configuración: Database.php no encontrado']);
        exit;
    }

    require_once $base_path . 'config/Database.php';
    
    if (!file_exists($base_path . 'models/Usuario.php')) {
        error_log("DEBUG: No se encuentra Usuario.php");
        http_response_code(500);
        echo json_encode(['error' => 'Error de configuración: Usuario.php no encontrado']);
        exit;
    }

    require_once $base_path . 'models/Usuario.php';

    // Crear instancia de usuario
    $usuario = new Usuario();
    
    // Intentar login
    $result = $usuario->login($data['email'], $data['password']);
    
    if ($result) {
        error_log("DEBUG: Login exitoso para: " . $data['email']);
        
        // Iniciar sesión
        session_start();
        $_SESSION['usuario'] = $result;
        
        echo json_encode([
            'success' => true,
            'message' => 'Login exitoso',
            'data' => $result
        ]);
    } else {
        error_log("DEBUG: Login fallido para: " . $data['email']);
        http_response_code(401);
        echo json_encode([
            'success' => false,
            'message' => 'Credenciales inválidas'
        ]);
    }

} catch (Exception $e) {
    error_log("DEBUG: Excepción en login: " . $e->getMessage());
    error_log("DEBUG: Stack trace: " . $e->getTraceAsString());
    
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Error interno del servidor: ' . $e->getMessage()
    ]);
}
?>

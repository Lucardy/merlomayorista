<?php
require_once __DIR__ . '/../models/Usuario.php';
require_once __DIR__ . '/../utils/Response.php';

class AuthController {
    private $usuario;

    public function __construct() {
        $this->usuario = new Usuario();
    }

    public function login($email, $password) {
        try {
            // Log para depuración
            error_log("Intentando login con email: " . $email);
            
            $usuario = $this->usuario->login($email, $password);
            
            // Log para depuración
            error_log("Resultado del login: " . ($usuario ? "éxito" : "fallido"));
            if ($usuario) {
                error_log("Datos del usuario: " . json_encode($usuario));
            }
            
            if (!$usuario) {
                return Response::unauthorized('Credenciales inválidas');
            }

            // Iniciar sesión
            require_once __DIR__ . '/../utils/Auth.php';
            session_start_secure();
            $_SESSION['usuario'] = $usuario;

            return Response::success($usuario, 'Login exitoso');

        } catch (Exception $e) {
            // Log del error
            error_log("Error en login: " . $e->getMessage());
            return Response::serverError('Error en el servidor: ' . $e->getMessage());
        }
    }

    public function registro($datos) {
        try {
            // Validar datos requeridos
            $camposRequeridos = ['nombre', 'apellido', 'email', 'password', 'rol_id'];
            foreach ($camposRequeridos as $campo) {
                if (!isset($datos[$campo]) || empty($datos[$campo])) {
                    return Response::error("El campo {$campo} es requerido", 422);
                }
            }

            // Crear usuario
            $id = $this->usuario->crear($datos);
            if (!$id) {
                return Response::error('Error al crear el usuario');
            }

            return Response::created(['id' => $id], 'Usuario registrado exitosamente');

        } catch (Exception $e) {
            return Response::serverError('Error en el servidor');
        }
    }

    public function logout() {
        require_once __DIR__ . '/../utils/Auth.php';
        session_start_secure();
        session_destroy();
        return Response::success(null, 'Sesión cerrada exitosamente');
    }

    public function verificarSesion() {
        require_once __DIR__ . '/../utils/Auth.php';
        session_start_secure();
        if (isset($_SESSION['usuario'])) {
            return Response::success($_SESSION['usuario'], 'Sesión activa');
        }
        return Response::error('No hay sesión activa', 401);
    }
} 
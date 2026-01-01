<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/error_log.php';

class Usuario {
    private $conn;
    private $table = 'usuarios';

    public function __construct() {
        $database = new Database();
        $this->conn = $database->getConnection();
    }

    public function login($email, $password) {
        try {
            $query = "SELECT u.*, r.nombre as rol_nombre 
                     FROM " . $this->table . " u 
                     JOIN roles r ON u.rol_id = r.id 
                     WHERE u.email = :email AND u.activo = 1";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':email', $email);
            $stmt->execute();

            $usuario = $stmt->fetch(PDO::FETCH_ASSOC);
            
            // Logs de depuración eliminados para no exponer datos sensibles
            
            if ($usuario && password_verify($password, $usuario['password'])) {
                // Remover password antes de devolver
                unset($usuario['password']);
                return $usuario;
            }
            
            return false;
        } catch (Exception $e) {
            log_error("Error en Usuario::login");
            throw $e;
        }
    }

    public function crear($datos) {
        $query = "INSERT INTO " . $this->table . " 
                 (nombre, apellido, email, password, rol_id) 
                 VALUES 
                 (:nombre, :apellido, :email, :password, :rol_id)";

        $stmt = $this->conn->prepare($query);

        // Sanitizar y hashear password
        $datos['password'] = password_hash($datos['password'], PASSWORD_DEFAULT);

        // Vincular parámetros
        $stmt->bindParam(':nombre', $datos['nombre']);
        $stmt->bindParam(':apellido', $datos['apellido']);
        $stmt->bindParam(':email', $datos['email']);
        $stmt->bindParam(':password', $datos['password']);
        $stmt->bindParam(':rol_id', $datos['rol_id']);

        if($stmt->execute()) {
            return $this->conn->lastInsertId();
        }

        return false;
    }

    public function obtenerPorId($id) {
        $query = "SELECT u.*, r.nombre as rol_nombre 
                 FROM " . $this->table . " u 
                 JOIN roles r ON u.rol_id = r.id 
                 WHERE u.id = :id AND u.activo = 1";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $id);
        $stmt->execute();

        $usuario = $stmt->fetch(PDO::FETCH_ASSOC);
        if ($usuario) {
            unset($usuario['password']);
        }
        return $usuario;
    }

    public function actualizar($id, $datos) {
        $query = "UPDATE " . $this->table . " 
                 SET nombre = :nombre, 
                     apellido = :apellido, 
                     email = :email, 
                     rol_id = :rol_id 
                 WHERE id = :id";

        $stmt = $this->conn->prepare($query);

        // Vincular parámetros
        $stmt->bindParam(':nombre', $datos['nombre']);
        $stmt->bindParam(':apellido', $datos['apellido']);
        $stmt->bindParam(':email', $datos['email']);
        $stmt->bindParam(':rol_id', $datos['rol_id']);
        $stmt->bindParam(':id', $id);

        return $stmt->execute();
    }

    public function cambiarPassword($id, $nuevaPassword) {
        $query = "UPDATE " . $this->table . " 
                 SET password = :password 
                 WHERE id = :id";

        $stmt = $this->conn->prepare($query);
        
        $hashedPassword = password_hash($nuevaPassword, PASSWORD_DEFAULT);
        
        $stmt->bindParam(':password', $hashedPassword);
        $stmt->bindParam(':id', $id);

        return $stmt->execute();
    }

    public function desactivar($id) {
        $query = "UPDATE " . $this->table . " 
                 SET activo = 0 
                 WHERE id = :id";

        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $id);

        return $stmt->execute();
    }
} 
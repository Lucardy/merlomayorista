<?php
require_once __DIR__ . '/../config/Database.php';

class Talle {
    private $conn;
    private $table = 'talles';

    public function __construct() {
        $database = new Database();
        $this->conn = $database->getConnection();
    }

    public function listar() {
        $query = "SELECT t.*, tt.nombre as tipo_talle 
                 FROM " . $this->table . " t 
                 JOIN tipos_talle tt ON t.tipo_talle_id = tt.id 
                 ORDER BY tt.nombre, t.orden";
        
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function obtenerPorId($id) {
        $query = "SELECT t.*, tt.nombre as tipo_talle 
                 FROM " . $this->table . " t 
                 JOIN tipos_talle tt ON t.tipo_talle_id = tt.id 
                 WHERE t.id = :id";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $id);
        $stmt->execute();
        
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    public function obtenerPorTipo($tipo_id) {
        $query = "SELECT * FROM " . $this->table . " 
                 WHERE tipo_talle_id = :tipo_id 
                 ORDER BY orden";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':tipo_id', $tipo_id);
        $stmt->execute();
        
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function crear($datos) {
        $query = "INSERT INTO " . $this->table . " 
                 (tipo_talle_id, nombre, orden) 
                 VALUES 
                 (:tipo_talle_id, :nombre, :orden)";
        
        $stmt = $this->conn->prepare($query);
        
        $stmt->bindParam(':tipo_talle_id', $datos['tipo_talle_id']);
        $stmt->bindParam(':nombre', $datos['nombre']);
        $stmt->bindParam(':orden', $datos['orden']);
        
        if($stmt->execute()) {
            return $this->conn->lastInsertId();
        }
        
        return false;
    }

    public function actualizar($id, $datos) {
        $query = "UPDATE " . $this->table . " 
                 SET tipo_talle_id = :tipo_talle_id, 
                     nombre = :nombre, 
                     orden = :orden 
                 WHERE id = :id";
        
        $stmt = $this->conn->prepare($query);
        
        $stmt->bindParam(':tipo_talle_id', $datos['tipo_talle_id']);
        $stmt->bindParam(':nombre', $datos['nombre']);
        $stmt->bindParam(':orden', $datos['orden']);
        $stmt->bindParam(':id', $id);
        
        return $stmt->execute();
    }

    public function eliminar($id) {
        $query = "DELETE FROM " . $this->table . " WHERE id = :id";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $id);
        
        return $stmt->execute();
    }
} 
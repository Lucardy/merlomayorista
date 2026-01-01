<?php
require_once __DIR__ . '/../config/Database.php';

class ProductoTalle {
    private $conn;
    private $table = 'producto_talles';

    public function __construct() {
        $database = new Database();
        $this->conn = $database->getConnection();
    }

    public function obtenerPorProducto($producto_id) {
        $query = "SELECT pt.*, t.nombre as talle, tt.nombre as tipo_talle 
                 FROM " . $this->table . " pt 
                 JOIN talles t ON pt.talle_id = t.id 
                 JOIN tipos_talle tt ON t.tipo_talle_id = tt.id 
                 WHERE pt.producto_id = :producto_id 
                 ORDER BY tt.nombre, t.orden";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':producto_id', $producto_id);
        $stmt->execute();
        
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function asignarTalle($producto_id, $talle_id) {
        $query = "INSERT INTO " . $this->table . " 
                 (producto_id, talle_id) 
                 VALUES 
                 (:producto_id, :talle_id)";
        
        $stmt = $this->conn->prepare($query);
        
        $stmt->bindParam(':producto_id', $producto_id);
        $stmt->bindParam(':talle_id', $talle_id);
        
        return $stmt->execute();
    }

    public function quitarTalle($producto_id, $talle_id) {
        $query = "DELETE FROM " . $this->table . " 
                 WHERE producto_id = :producto_id 
                 AND talle_id = :talle_id";
        
        $stmt = $this->conn->prepare($query);
        
        $stmt->bindParam(':producto_id', $producto_id);
        $stmt->bindParam(':talle_id', $talle_id);
        
        return $stmt->execute();
    }

    public function quitarTodosLosTalles($producto_id) {
        $query = "DELETE FROM " . $this->table . " 
                 WHERE producto_id = :producto_id";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':producto_id', $producto_id);
        
        return $stmt->execute();
    }
} 
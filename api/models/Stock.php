<?php
require_once __DIR__ . '/../config/Database.php';

class Stock {
    private $conn;
    private $table = 'stock_productos';

    public function __construct() {
        $database = new Database();
        $this->conn = $database->getConnection();
    }

    public function obtenerPorProducto($producto_id) {
        $query = "SELECT s.*, t.nombre as talle, tt.nombre as tipo_talle 
                 FROM " . $this->table . " s 
                 JOIN talles t ON s.talle_id = t.id 
                 JOIN tipos_talle tt ON t.tipo_talle_id = tt.id 
                 WHERE s.producto_id = :producto_id 
                 ORDER BY tt.nombre, t.orden";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':producto_id', $producto_id);
        $stmt->execute();
        
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function actualizarStock($producto_id, $talle_id, $cantidad) {
        $query = "INSERT INTO " . $this->table . " 
                 (producto_id, talle_id, cantidad) 
                 VALUES 
                 (:producto_id, :talle_id, :cantidad) 
                 ON DUPLICATE KEY UPDATE 
                 cantidad = :cantidad";
        
        $stmt = $this->conn->prepare($query);
        
        $stmt->bindParam(':producto_id', $producto_id);
        $stmt->bindParam(':talle_id', $talle_id);
        $stmt->bindParam(':cantidad', $cantidad);
        
        return $stmt->execute();
    }

    public function registrarMovimiento($producto_id, $talle_id, $cantidad, $tipo, $observacion = '') {
        try {
            $this->conn->beginTransaction();

            // Actualizar stock
            $query_stock = "INSERT INTO " . $this->table . " 
                           (producto_id, talle_id, cantidad) 
                           VALUES 
                           (:producto_id, :talle_id, :cantidad) 
                           ON DUPLICATE KEY UPDATE 
                           cantidad = cantidad + :cantidad";
            
            $stmt_stock = $this->conn->prepare($query_stock);
            $stmt_stock->bindParam(':producto_id', $producto_id);
            $stmt_stock->bindParam(':talle_id', $talle_id);
            $stmt_stock->bindParam(':cantidad', $cantidad);
            $stmt_stock->execute();

            // Registrar movimiento
            $query_mov = "INSERT INTO movimientos_stock 
                         (producto_id, talle_id, cantidad, tipo, observacion) 
                         VALUES 
                         (:producto_id, :talle_id, :cantidad, :tipo, :observacion)";
            
            $stmt_mov = $this->conn->prepare($query_mov);
            $stmt_mov->bindParam(':producto_id', $producto_id);
            $stmt_mov->bindParam(':talle_id', $talle_id);
            $stmt_mov->bindParam(':cantidad', $cantidad);
            $stmt_mov->bindParam(':tipo', $tipo);
            $stmt_mov->bindParam(':observacion', $observacion);
            $stmt_mov->execute();

            $this->conn->commit();
            return true;
        } catch (Exception $e) {
            $this->conn->rollBack();
            return false;
        }
    }

    public function obtenerHistorial($producto_id = null, $talle_id = null, $limit = 100) {
        $query = "SELECT m.*, t.nombre as talle, tt.nombre as tipo_talle 
                 FROM movimientos_stock m 
                 JOIN talles t ON m.talle_id = t.id 
                 JOIN tipos_talle tt ON t.tipo_talle_id = tt.id 
                 WHERE 1=1";
        
        if ($producto_id) {
            $query .= " AND m.producto_id = :producto_id";
        }
        if ($talle_id) {
            $query .= " AND m.talle_id = :talle_id";
        }
        
        $query .= " ORDER BY m.fecha DESC LIMIT :limit";
        
        $stmt = $this->conn->prepare($query);
        
        if ($producto_id) {
            $stmt->bindParam(':producto_id', $producto_id);
        }
        if ($talle_id) {
            $stmt->bindParam(':talle_id', $talle_id);
        }
        $stmt->bindParam(':limit', $limit, PDO::PARAM_INT);
        
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
} 
<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/constants.php';

class Banner {
    private $conn;
    private $table_name = TABLE_BANNERS;

    public $id;
    public $titulo;
    public $descripcion;
    public $imagen;
    public $url;
    public $orden;
    public $activo;
    public $created_at;
    public $updated_at;

    public function __construct() {
        $database = new Database();
        $this->conn = $database->getConnection();
    }

    public function crear() {
        $query = "INSERT INTO {$this->table_name} (" .
            BANNER_TITULO . ", " . BANNER_DESCRIPCION . ", " . BANNER_IMAGEN . ", " . BANNER_URL . ", " . BANNER_ORDEN . ", " . BANNER_ACTIVO . ") VALUES (:titulo, :descripcion, :imagen, :url, :orden, :activo)";
        $stmt = $this->conn->prepare($query);

        $this->titulo = $this->titulo ? htmlspecialchars(strip_tags($this->titulo)) : null;
        $this->descripcion = $this->descripcion ? htmlspecialchars(strip_tags($this->descripcion)) : null;
        $this->imagen = htmlspecialchars(strip_tags($this->imagen));
        $this->url = $this->url ? htmlspecialchars(strip_tags($this->url)) : null;
        $this->orden = intval($this->orden ?? 0);
        $this->activo = intval($this->activo ?? 1);

        $stmt->bindParam(':titulo', $this->titulo);
        $stmt->bindParam(':descripcion', $this->descripcion);
        $stmt->bindParam(':imagen', $this->imagen);
        $stmt->bindParam(':url', $this->url);
        $stmt->bindParam(':orden', $this->orden);
        $stmt->bindParam(':activo', $this->activo);

        if ($stmt->execute()) {
            $this->id = $this->conn->lastInsertId();
            return true;
        }
        return false;
    }

    public function listarActivos() {
        $query = "SELECT * FROM {$this->table_name} WHERE " . BANNER_ACTIVO . " = 1 ORDER BY " . BANNER_ORDEN . " ASC, " . BANNER_CREATED_AT . " DESC";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function listarTodos() {
        $query = "SELECT * FROM {$this->table_name} ORDER BY " . BANNER_ORDEN . " ASC, " . BANNER_CREATED_AT . " DESC";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function actualizar() {
        $query = "UPDATE {$this->table_name} SET " .
            BANNER_TITULO . " = :titulo, " .
            BANNER_DESCRIPCION . " = :descripcion, " .
            BANNER_IMAGEN . " = :imagen, " .
            BANNER_URL . " = :url, " .
            BANNER_ORDEN . " = :orden, " .
            BANNER_ACTIVO . " = :activo, " .
            BANNER_UPDATED_AT . " = NOW() WHERE " . BANNER_ID . " = :id";
        $stmt = $this->conn->prepare($query);

        $this->id = intval($this->id);
        $this->titulo = $this->titulo ? htmlspecialchars(strip_tags($this->titulo)) : null;
        $this->descripcion = $this->descripcion ? htmlspecialchars(strip_tags($this->descripcion)) : null;
        $this->imagen = htmlspecialchars(strip_tags($this->imagen));
        $this->url = $this->url ? htmlspecialchars(strip_tags($this->url)) : null;
        $this->orden = intval($this->orden ?? 0);
        $this->activo = intval($this->activo ?? 1);

        $stmt->bindParam(':id', $this->id);
        $stmt->bindParam(':titulo', $this->titulo);
        $stmt->bindParam(':descripcion', $this->descripcion);
        $stmt->bindParam(':imagen', $this->imagen);
        $stmt->bindParam(':url', $this->url);
        $stmt->bindParam(':orden', $this->orden);
        $stmt->bindParam(':activo', $this->activo);

        return $stmt->execute();
    }

    public function eliminar() {
        $query = "DELETE FROM {$this->table_name} WHERE " . BANNER_ID . " = :id";
        $stmt = $this->conn->prepare($query);
        $this->id = intval($this->id);
        $stmt->bindParam(':id', $this->id);
        return $stmt->execute();
    }
}



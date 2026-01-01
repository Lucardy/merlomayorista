<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/constants.php';

class Producto {
    private $conn;
    private $table_name = TABLE_PRODUCTOS;

    public $id;
    public $categoria_id;
    public $nombre;
    public $descripcion;
    public $precio;
    public $precio_oferta;
    public $precio_transferencia;
    public $imagen;
    public $estado;
    public $destacado;
    public $adicional;
    public $created_at;
    public $updated_at;

    public function __construct($db) {
        $this->conn = $db;
    }

    // Crear un nuevo producto
    public function crear() {
        $query = "INSERT INTO " . $this->table_name . "
                (" . PRODUCTO_NOMBRE . ", " . PRODUCTO_DESCRIPCION . ", " . PRODUCTO_PRECIO . ", " . 
                PRODUCTO_PRECIO_OFERTA . ", " . PRODUCTO_PRECIO_TRANSFERENCIA . ", " . PRODUCTO_CATEGORIA_ID . ", " . 
                PRODUCTO_ESTADO . ", destacado, " . PRODUCTO_ADICIONAL . ", " . PRODUCTO_IMAGEN . ", " . PRODUCTO_CREATED_AT . ")
                VALUES
                (:nombre, :descripcion, :precio, :precio_oferta, :precio_transferencia, :categoria_id, :estado, :destacado, :adicional, :imagen, NOW())";

        $stmt = $this->conn->prepare($query);

        // Sanitizar datos
        $this->nombre = htmlspecialchars(strip_tags($this->nombre));
        $this->descripcion = htmlspecialchars(strip_tags($this->descripcion));
        $this->precio = intval($this->precio);
        $this->precio_oferta = $this->precio_oferta ? intval($this->precio_oferta) : null;
        $this->precio_transferencia = $this->precio_transferencia ? intval($this->precio_transferencia) : null;
        $this->categoria_id = intval($this->categoria_id);
        $this->estado = $this->estado ?? ESTADO_ACTIVO;
        $this->destacado = $this->destacado ?? false;
        $this->adicional = $this->adicional ? htmlspecialchars(strip_tags($this->adicional)) : null;
        $this->imagen = $this->imagen ?? null;

        // Vincular valores
        $stmt->bindParam(":nombre", $this->nombre);
        $stmt->bindParam(":descripcion", $this->descripcion);
        $stmt->bindParam(":precio", $this->precio);
        $stmt->bindParam(":precio_oferta", $this->precio_oferta);
        $stmt->bindParam(":precio_transferencia", $this->precio_transferencia);
        $stmt->bindParam(":categoria_id", $this->categoria_id);
        $stmt->bindParam(":estado", $this->estado);
        $stmt->bindParam(":destacado", $this->destacado);
        $stmt->bindParam(":adicional", $this->adicional);
        $stmt->bindParam(":imagen", $this->imagen);

        if ($stmt->execute()) {
            $this->id = $this->conn->lastInsertId();
            return true;
        }

        return false;
    }

    // Leer todos los productos
    public function leer() {
        $query = "SELECT p.*, c." . PRODUCTO_NOMBRE . " as categoria_nombre 
                FROM " . $this->table_name . " p
                LEFT JOIN " . TABLE_CATEGORIAS . " c ON p." . PRODUCTO_CATEGORIA_ID . " = c." . PRODUCTO_ID . "
                WHERE p." . PRODUCTO_ID . " = :id";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $this->id);
        $stmt->execute();
        
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if($row) {
            $this->categoria_id = $row[PRODUCTO_CATEGORIA_ID];
            $this->nombre = $row[PRODUCTO_NOMBRE];
            $this->descripcion = $row[PRODUCTO_DESCRIPCION];
            $this->precio = $row[PRODUCTO_PRECIO];
            $this->imagen = $row[PRODUCTO_IMAGEN];
            $this->estado = $row[PRODUCTO_ESTADO];
            $this->destacado = $row['destacado'];
            $this->adicional = $row[PRODUCTO_ADICIONAL];
            $this->created_at = $row[PRODUCTO_CREATED_AT];
            $this->updated_at = $row[PRODUCTO_UPDATED_AT];
            return true;
        }
        return false;
    }

    // Leer un producto específico
    public function leerUno() {
        $query = "SELECT p.*, c." . PRODUCTO_NOMBRE . " as categoria_nombre 
                FROM " . $this->table_name . " p
                LEFT JOIN " . TABLE_CATEGORIAS . " c ON p." . PRODUCTO_CATEGORIA_ID . " = c." . PRODUCTO_ID . "
                WHERE p." . PRODUCTO_ID . " = ? 
                LIMIT 0,1";

        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(1, $this->id);
        $stmt->execute();
        
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if($row) {
            $this->categoria_id = $row[PRODUCTO_CATEGORIA_ID];
            $this->nombre = $row[PRODUCTO_NOMBRE];
            $this->descripcion = $row[PRODUCTO_DESCRIPCION];
            $this->precio = $row[PRODUCTO_PRECIO];
            $this->precio_oferta = $row[PRODUCTO_PRECIO_OFERTA];
            $this->precio_transferencia = $row[PRODUCTO_PRECIO_TRANSFERENCIA];
            $this->imagen = $row[PRODUCTO_IMAGEN];
            $this->estado = $row[PRODUCTO_ESTADO];
            $this->destacado = $row['destacado'];
            $this->adicional = $row[PRODUCTO_ADICIONAL];
            $this->created_at = $row[PRODUCTO_CREATED_AT];
            $this->updated_at = $row[PRODUCTO_UPDATED_AT];
            return true;
        }
        return false;
    }

    // Actualizar un producto
    public function actualizar() {
        $query = "UPDATE " . $this->table_name . "
                SET
                    " . PRODUCTO_NOMBRE . " = :nombre,
                    " . PRODUCTO_DESCRIPCION . " = :descripcion,
                    " . PRODUCTO_PRECIO . " = :precio,
                    " . PRODUCTO_PRECIO_OFERTA . " = :precio_oferta,
                    " . PRODUCTO_PRECIO_TRANSFERENCIA . " = :precio_transferencia,
                    " . PRODUCTO_CATEGORIA_ID . " = :categoria_id,
                    " . PRODUCTO_ESTADO . " = :estado,
                    destacado = :destacado,
                    " . PRODUCTO_ADICIONAL . " = :adicional,
                    " . PRODUCTO_IMAGEN . " = :imagen,
                    " . PRODUCTO_UPDATED_AT . " = NOW()
                WHERE
                    " . PRODUCTO_ID . " = :id";

        $stmt = $this->conn->prepare($query);

        // Sanitizar datos
        $this->nombre = htmlspecialchars(strip_tags($this->nombre));
        $this->descripcion = htmlspecialchars(strip_tags($this->descripcion));
        $this->precio = intval($this->precio);
        $this->precio_oferta = $this->precio_oferta ? intval($this->precio_oferta) : null;
        $this->precio_transferencia = $this->precio_transferencia ? intval($this->precio_transferencia) : null;
        $this->categoria_id = intval($this->categoria_id);
        $this->estado = $this->estado ?? ESTADO_ACTIVO;
        $this->destacado = $this->destacado ?? false;
        $this->adicional = $this->adicional ? htmlspecialchars(strip_tags($this->adicional)) : null;
        $this->imagen = $this->imagen ?? null;

        // Vincular valores
        $stmt->bindParam(":nombre", $this->nombre);
        $stmt->bindParam(":descripcion", $this->descripcion);
        $stmt->bindParam(":precio", $this->precio);
        $stmt->bindParam(":precio_oferta", $this->precio_oferta);
        $stmt->bindParam(":precio_transferencia", $this->precio_transferencia);
        $stmt->bindParam(":categoria_id", $this->categoria_id);
        $stmt->bindParam(":estado", $this->estado);
        $stmt->bindParam(":destacado", $this->destacado);
        $stmt->bindParam(":adicional", $this->adicional);
        $stmt->bindParam(":imagen", $this->imagen);
        $stmt->bindParam(":id", $this->id);

        return $stmt->execute();
    }

    // Eliminar un producto
    public function eliminar() {
        // Primero eliminar las imágenes asociadas
        $query = "DELETE FROM " . TABLE_IMAGENES_PRODUCTO . " WHERE " . IMAGEN_PRODUCTO_ID . " = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $this->id);
        $stmt->execute();

        // Luego eliminar el producto
        $query = "DELETE FROM " . $this->table_name . " WHERE " . PRODUCTO_ID . " = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $this->id);

        return $stmt->execute();
    }

    // Buscar productos por categoría
    public function buscarPorCategoria($categoria_id) {
        $query = "SELECT p.*, c." . PRODUCTO_NOMBRE . " as categoria_nombre 
                FROM " . $this->table_name . " p
                LEFT JOIN " . TABLE_CATEGORIAS . " c ON p." . PRODUCTO_CATEGORIA_ID . " = c." . PRODUCTO_ID . "
                WHERE p." . PRODUCTO_CATEGORIA_ID . " = ?
                ORDER BY p." . PRODUCTO_NOMBRE;

        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(1, $categoria_id);
        $stmt->execute();
        return $stmt;
    }

    public function agregarImagen($ruta, $nombre_archivo, $orden = 0) {
        $query = "INSERT INTO " . TABLE_IMAGENES_PRODUCTO . " 
                 (" . IMAGEN_PRODUCTO_ID . ", " . IMAGEN_NOMBRE_ARCHIVO . ", " . IMAGEN_RUTA . ", " . 
                 IMAGEN_ES_PRINCIPAL . ", " . IMAGEN_ORDEN . ") 
                 VALUES 
                 (:producto_id, :nombre_archivo, :ruta, :es_principal, :orden)";
        
        $stmt = $this->conn->prepare($query);

        $es_principal = $orden === 0 ? 1 : 0;

        $stmt->bindParam(":producto_id", $this->id);
        $stmt->bindParam(":nombre_archivo", $nombre_archivo);
        $stmt->bindParam(":ruta", $ruta);
        $stmt->bindParam(":es_principal", $es_principal);
        $stmt->bindParam(":orden", $orden);

        return $stmt->execute();
    }

    public function obtenerImagenes() {
        $query = "SELECT * FROM " . TABLE_IMAGENES_PRODUCTO . " 
                 WHERE " . IMAGEN_PRODUCTO_ID . " = :producto_id 
                 ORDER BY " . IMAGEN_ORDEN . " ASC";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":producto_id", $this->id);
        $stmt->execute();

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function eliminarImagen($imagen_id) {
        $query = "DELETE FROM " . TABLE_IMAGENES_PRODUCTO . " 
                 WHERE " . IMAGEN_ID . " = :id AND " . IMAGEN_PRODUCTO_ID . " = :producto_id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $imagen_id);
        $stmt->bindParam(":producto_id", $this->id);

        return $stmt->execute();
    }

    public function leerTodos() {
        $query = "SELECT p.*, c." . PRODUCTO_NOMBRE . " as categoria_nombre 
                FROM " . $this->table_name . " p
                LEFT JOIN " . TABLE_CATEGORIAS . " c ON p." . PRODUCTO_CATEGORIA_ID . " = c." . PRODUCTO_ID . "
                ORDER BY p." . PRODUCTO_NOMBRE . " ASC";

        $stmt = $this->conn->prepare($query);
        $stmt->execute();

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}
?> 
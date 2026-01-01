<?php
// Archivo base para el controlador de Productos
require_once __DIR__ . '/../models/Producto.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/constants.php';
require_once __DIR__ . '/../utils/Response.php';

class ProductoController {
    private $modelo;
    private $db;

    public function __construct() {
        $database = new Database();
        $this->db = $database->getConnection();
        $this->modelo = new Producto($this->db);
    }

    public function obtenerTodos() {
        try {
            $query = "SELECT p.*, c." . PRODUCTO_NOMBRE . " as categoria_nombre 
                     FROM " . TABLE_PRODUCTOS . " p 
                     LEFT JOIN " . TABLE_CATEGORIAS . " c ON p." . PRODUCTO_CATEGORIA_ID . " = c." . PRODUCTO_ID . " 
                     ORDER BY p." . PRODUCTO_CREATED_AT . " DESC";
            
            $stmt = $this->db->prepare($query);
            $stmt->execute();
            
            $productos = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            // Obtener imágenes para cada producto
            foreach ($productos as &$producto) {
                $query = "SELECT " . IMAGEN_RUTA . ", " . IMAGEN_NOMBRE_ARCHIVO . ", " . IMAGEN_ES_PRINCIPAL . ", " . IMAGEN_ORDEN . " 
                         FROM " . TABLE_IMAGENES_PRODUCTO . " 
                         WHERE " . IMAGEN_PRODUCTO_ID . " = ? 
                         ORDER BY " . IMAGEN_ORDEN . " ASC";
                $stmt = $this->db->prepare($query);
                $stmt->execute([$producto[PRODUCTO_ID]]);
                $imagenes = $stmt->fetchAll(PDO::FETCH_ASSOC);
                $producto['imagenes'] = $imagenes;
            }

            Response::success($productos, 'Productos obtenidos exitosamente');
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode([
                'status' => 'error',
                'message' => 'Error al obtener los productos: ' . $e->getMessage()
            ]);
        }
    }

    public function obtenerUno($id) {
        try {
            $query = "SELECT p.*, c." . PRODUCTO_NOMBRE . " as categoria_nombre 
                     FROM " . TABLE_PRODUCTOS . " p 
                     LEFT JOIN " . TABLE_CATEGORIAS . " c ON p." . PRODUCTO_CATEGORIA_ID . " = c." . PRODUCTO_ID . " 
                     WHERE p." . PRODUCTO_ID . " = ?";
            
            $stmt = $this->db->prepare($query);
            $stmt->execute([$id]);
            
            $producto = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if ($producto) {
                // Obtener imágenes del producto
                $query = "SELECT " . IMAGEN_RUTA . ", " . IMAGEN_NOMBRE_ARCHIVO . ", " . IMAGEN_ES_PRINCIPAL . ", " . IMAGEN_ORDEN . " 
                         FROM " . TABLE_IMAGENES_PRODUCTO . " 
                         WHERE " . IMAGEN_PRODUCTO_ID . " = ? 
                         ORDER BY " . IMAGEN_ORDEN . " ASC";
                $stmt = $this->db->prepare($query);
                $stmt->execute([$id]);
                $imagenes = $stmt->fetchAll(PDO::FETCH_ASSOC);
                $producto['imagenes'] = $imagenes;

                Response::success($producto, 'Producto obtenido exitosamente');
            } else {
                http_response_code(404);
                Response::notFound('Producto no encontrado');
            }
        } catch (Exception $e) {
            Response::serverError('Error al obtener el producto: ' . $e->getMessage());
        }
    }

    public function obtenerPorCategoria($categoria_id) {
        try {
            $query = "SELECT p.*, c." . PRODUCTO_NOMBRE . " as categoria_nombre 
                     FROM " . TABLE_PRODUCTOS . " p 
                     LEFT JOIN " . TABLE_CATEGORIAS . " c ON p." . PRODUCTO_CATEGORIA_ID . " = c." . PRODUCTO_ID . " 
                     WHERE p." . PRODUCTO_CATEGORIA_ID . " = ? 
                     ORDER BY p." . PRODUCTO_CREATED_AT . " DESC";
            
            $stmt = $this->db->prepare($query);
            $stmt->execute([$categoria_id]);
            
            $productos = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            // Obtener imágenes para cada producto
            foreach ($productos as &$producto) {
                $query = "SELECT " . IMAGEN_RUTA . ", " . IMAGEN_NOMBRE_ARCHIVO . ", " . IMAGEN_ES_PRINCIPAL . ", " . IMAGEN_ORDEN . " 
                         FROM " . TABLE_IMAGENES_PRODUCTO . " 
                         WHERE " . IMAGEN_PRODUCTO_ID . " = ? 
                         ORDER BY " . IMAGEN_ORDEN . " ASC";
                $stmt = $this->db->prepare($query);
                $stmt->execute([$producto[PRODUCTO_ID]]);
                $imagenes = $stmt->fetchAll(PDO::FETCH_ASSOC);
                $producto['imagenes'] = $imagenes;
            }

            Response::success($productos, 'Productos obtenidos exitosamente');
        } catch (Exception $e) {
            Response::serverError('Error al obtener los productos: ' . $e->getMessage());
        }
    }

    public function crear($datos) {
        try {
            // Validar datos requeridos
            if (empty($datos[PRODUCTO_NOMBRE]) || empty($datos[PRODUCTO_DESCRIPCION]) || 
                empty($datos[PRODUCTO_PRECIO]) || empty($datos[PRODUCTO_CATEGORIA_ID])) {
                throw new Exception('Todos los campos son requeridos');
            }

            // Preparar la consulta SQL
            $query = "INSERT INTO " . TABLE_PRODUCTOS . " 
                     (" . PRODUCTO_NOMBRE . ", " . PRODUCTO_DESCRIPCION . ", " . PRODUCTO_PRECIO . ", " . 
                     PRODUCTO_PRECIO_OFERTA . ", " . PRODUCTO_PRECIO_TRANSFERENCIA . ", " . PRODUCTO_CATEGORIA_ID . ", " . 
                     PRODUCTO_ESTADO . ", " . PRODUCTO_IMAGEN . ", " . PRODUCTO_CREATED_AT . ") 
                     VALUES 
                     (:nombre, :descripcion, :precio, :precio_oferta, :precio_transferencia, :categoria_id, :estado, :imagen, NOW())";
            
            $stmt = $this->db->prepare($query);
            
            // Ejecutar la consulta con los datos
            $stmt->execute([
                ':nombre' => $datos[PRODUCTO_NOMBRE],
                ':descripcion' => $datos[PRODUCTO_DESCRIPCION],
                ':precio' => $datos[PRODUCTO_PRECIO],
                ':precio_oferta' => isset($datos[PRODUCTO_PRECIO_OFERTA]) && !empty($datos[PRODUCTO_PRECIO_OFERTA]) ? $datos[PRODUCTO_PRECIO_OFERTA] : null,
                ':precio_transferencia' => isset($datos[PRODUCTO_PRECIO_TRANSFERENCIA]) && !empty($datos[PRODUCTO_PRECIO_TRANSFERENCIA]) ? $datos[PRODUCTO_PRECIO_TRANSFERENCIA] : null,
                ':categoria_id' => $datos[PRODUCTO_CATEGORIA_ID],
                ':estado' => $datos[PRODUCTO_ESTADO] ?? ESTADO_ACTIVO,
                ':imagen' => $datos[PRODUCTO_IMAGEN] ?? null
            ]);
            
            $producto_id = $this->db->lastInsertId();
            
            // Procesar imágenes si existen
            if (!empty($datos['imagenes'])) {
                foreach ($datos['imagenes'] as $index => $imagen) {
                    $query = "INSERT INTO " . TABLE_IMAGENES_PRODUCTO . " 
                             (" . IMAGEN_PRODUCTO_ID . ", " . IMAGEN_NOMBRE_ARCHIVO . ", " . IMAGEN_RUTA . ", " . 
                             IMAGEN_ES_PRINCIPAL . ", " . IMAGEN_ORDEN . ") 
                             VALUES 
                             (:producto_id, :nombre_archivo, :ruta, :es_principal, :orden)";
                    
                    $stmt = $this->db->prepare($query);
                    $stmt->execute([
                        ':producto_id' => $producto_id,
                        ':nombre_archivo' => $imagen['nombre_archivo'] ?? '',
                        ':ruta' => $imagen['ruta'],
                        ':es_principal' => $index === 0 ? 1 : 0,
                        ':orden' => $index
                    ]);
                }
            }
            
            Response::created(['id' => $producto_id], 'Producto creado exitosamente');
        } catch (Exception $e) {
            Response::serverError('Error al crear el producto: ' . $e->getMessage());
        }
    }

    public function actualizar($id, $datos) {
        try {
            $this->db->beginTransaction();

            // Actualizar el producto
            $query = "UPDATE " . TABLE_PRODUCTOS . " 
                     SET " . PRODUCTO_NOMBRE . " = ?, " . PRODUCTO_DESCRIPCION . " = ?, " . 
                     PRODUCTO_PRECIO . " = ?, " . PRODUCTO_PRECIO_OFERTA . " = ?, " . PRODUCTO_PRECIO_TRANSFERENCIA . " = ?, " . 
                     PRODUCTO_CATEGORIA_ID . " = ?, " . PRODUCTO_ESTADO . " = ?, destacado = ?, " . PRODUCTO_ADICIONAL . " = ?, " . PRODUCTO_UPDATED_AT . " = NOW() 
                     WHERE " . PRODUCTO_ID . " = ?";
            
            $stmt = $this->db->prepare($query);
            $stmt->execute([
                $datos[PRODUCTO_NOMBRE],
                $datos[PRODUCTO_DESCRIPCION] ?? null,
                $datos[PRODUCTO_PRECIO],
                isset($datos[PRODUCTO_PRECIO_OFERTA]) && !empty($datos[PRODUCTO_PRECIO_OFERTA]) ? $datos[PRODUCTO_PRECIO_OFERTA] : null,
                isset($datos[PRODUCTO_PRECIO_TRANSFERENCIA]) && !empty($datos[PRODUCTO_PRECIO_TRANSFERENCIA]) ? $datos[PRODUCTO_PRECIO_TRANSFERENCIA] : null,
                $datos[PRODUCTO_CATEGORIA_ID],
                $datos[PRODUCTO_ESTADO] ?? ESTADO_ACTIVO,
                isset($datos['destacado']) ? (bool)$datos['destacado'] : false,
                $datos[PRODUCTO_ADICIONAL] ?? null,
                $id
            ]);

            // Solo actualizar imágenes si se enviaron explícitamente
            if (isset($datos['imagenes']) && is_array($datos['imagenes'])) {
                // Obtener las rutas de las imágenes existentes
                $query = "SELECT " . IMAGEN_RUTA . " FROM " . TABLE_IMAGENES_PRODUCTO . " WHERE " . IMAGEN_PRODUCTO_ID . " = ?";
                $stmt = $this->db->prepare($query);
                $stmt->execute([$id]);
                $imagenesExistentes = $stmt->fetchAll(PDO::FETCH_ASSOC);

                // Eliminar las imágenes existentes de la base de datos
                $query = "DELETE FROM " . TABLE_IMAGENES_PRODUCTO . " WHERE " . IMAGEN_PRODUCTO_ID . " = ?";
                $stmt = $this->db->prepare($query);
                $stmt->execute([$id]);

                // Eliminar los archivos físicos de las imágenes que ya no se usarán
                foreach ($imagenesExistentes as $imagen) {
                    $rutaCompleta = __DIR__ . '/../' . $imagen[IMAGEN_RUTA];
                    if (file_exists($rutaCompleta)) {
                        unlink($rutaCompleta);
                    }
                }

                // Insertar las imágenes (nuevas o existentes que se mantienen)
                if (!empty($datos['imagenes'])) {
                    $query = "INSERT INTO " . TABLE_IMAGENES_PRODUCTO . " 
                             (" . IMAGEN_PRODUCTO_ID . ", " . IMAGEN_RUTA . ", " . IMAGEN_NOMBRE_ARCHIVO . ", " . 
                             IMAGEN_ES_PRINCIPAL . ", " . IMAGEN_ORDEN . ") 
                             VALUES (?, ?, ?, ?, ?)";
                    $stmt = $this->db->prepare($query);
                    
                    foreach ($datos['imagenes'] as $index => $imagen) {
                        $stmt->execute([
                            $id,
                            $imagen[IMAGEN_RUTA],
                            $imagen[IMAGEN_NOMBRE_ARCHIVO],
                            $index === 0 ? 1 : 0,
                            $index
                        ]);
                    }
                }
            }

            $this->db->commit();

            // Obtener el producto actualizado
            $query = "SELECT p.*, c." . PRODUCTO_NOMBRE . " as categoria_nombre 
                     FROM " . TABLE_PRODUCTOS . " p 
                     LEFT JOIN " . TABLE_CATEGORIAS . " c ON p." . PRODUCTO_CATEGORIA_ID . " = c." . PRODUCTO_ID . " 
                     WHERE p." . PRODUCTO_ID . " = ?";
            
            $stmt = $this->db->prepare($query);
            $stmt->execute([$id]);
            $producto = $stmt->fetch(PDO::FETCH_ASSOC);

            // Obtener las imágenes del producto
            $query = "SELECT " . IMAGEN_RUTA . ", " . IMAGEN_NOMBRE_ARCHIVO . ", " . IMAGEN_ES_PRINCIPAL . ", " . IMAGEN_ORDEN . " 
                     FROM " . TABLE_IMAGENES_PRODUCTO . " 
                     WHERE " . IMAGEN_PRODUCTO_ID . " = ? 
                     ORDER BY " . IMAGEN_ORDEN . " ASC";
            $stmt = $this->db->prepare($query);
            $stmt->execute([$id]);
            $imagenes = $stmt->fetchAll(PDO::FETCH_ASSOC);
            $producto['imagenes'] = $imagenes;

            return $producto;
        } catch (Exception $e) {
            $this->db->rollBack();
            throw new Exception('Error al actualizar el producto: ' . $e->getMessage());
        }
    }

    public function eliminar($id) {
        try {
            $this->db->beginTransaction();

            // Obtener las rutas de las imágenes antes de eliminar
            $query = "SELECT " . IMAGEN_RUTA . " FROM " . TABLE_IMAGENES_PRODUCTO . " WHERE " . IMAGEN_PRODUCTO_ID . " = ?";
            $stmt = $this->db->prepare($query);
            $stmt->execute([$id]);
            $imagenes = $stmt->fetchAll(PDO::FETCH_ASSOC);

            // Eliminar las imágenes del producto
            $query = "DELETE FROM " . TABLE_IMAGENES_PRODUCTO . " WHERE " . IMAGEN_PRODUCTO_ID . " = ?";
            $stmt = $this->db->prepare($query);
            $stmt->execute([$id]);

            // Eliminar el producto
            $query = "DELETE FROM " . TABLE_PRODUCTOS . " WHERE " . PRODUCTO_ID . " = ?";
            $stmt = $this->db->prepare($query);
            $stmt->execute([$id]);

            $this->db->commit();

            // Eliminar los archivos de imagen físicamente
            foreach ($imagenes as $imagen) {
                $rutaCompleta = __DIR__ . '/../' . $imagen[IMAGEN_RUTA];
                if (file_exists($rutaCompleta)) {
                    unlink($rutaCompleta);
                }
            }

            return [ 'success' => true, 'message' => 'Producto eliminado correctamente' ];
        } catch (Exception $e) {
            $this->db->rollBack();
            throw new Exception('Error al eliminar el producto: ' . $e->getMessage());
        }
    }
}
?> 
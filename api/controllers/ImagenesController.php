<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/constants.php';
require_once __DIR__ . '/../utils/Response.php';

class ImagenesController {
    private $db;
    private $carpetaImagenes;

    public function __construct() {
        $database = new Database();
        $this->db = $database->getConnection();
        $this->carpetaImagenes = __DIR__ . '/../imagenes_productos/';
    }

    /**
     * Escanea la carpeta de imágenes y las asigna automáticamente a los productos
     */
    public function escanearYAsignarImagenes() {
        try {
            // Verificar que la carpeta existe
            if (!is_dir($this->carpetaImagenes)) {
                throw new Exception('La carpeta de imágenes no existe: ' . $this->carpetaImagenes);
            }

            $imagenesAsignadas = 0;
            $imagenesNoEncontradas = 0;
            $errores = [];

            // Obtener todos los archivos de imagen de la carpeta
            $archivos = $this->obtenerArchivosImagen($this->carpetaImagenes);
            
            error_log("ImagenesController: Encontrados " . count($archivos) . " archivos de imagen");

            foreach ($archivos as $archivo) {
                try {
                    // Extraer el código del producto del nombre del archivo
                    $codigoProducto = $this->extraerCodigoDelNombre($archivo);
                    
                    if (empty($codigoProducto)) {
                        $imagenesNoEncontradas++;
                        $errores[] = "No se pudo extraer código del archivo: $archivo";
                        continue;
                    }

                    // Buscar el producto en la base de datos
                    $producto = $this->buscarProductoPorCodigo($codigoProducto);
                    
                    if (!$producto) {
                        $imagenesNoEncontradas++;
                        $errores[] = "Producto con código '$codigoProducto' no encontrado para imagen: $archivo";
                        continue;
                    }

                    // Verificar si la imagen ya está asignada
                    if ($this->imagenYaAsignada($producto['id'], $archivo)) {
                        error_log("ImagenesController: Imagen ya asignada para producto $codigoProducto: $archivo");
                        continue;
                    }

                    // Asignar la imagen al producto
                    $rutaRelativa = 'imagenes_productos/' . $archivo;
                    $this->asignarImagenAProducto($producto['id'], $archivo, $rutaRelativa);
                    
                    $imagenesAsignadas++;
                    error_log("ImagenesController: Imagen asignada exitosamente - Producto: $codigoProducto, Archivo: $archivo");

                } catch (Exception $e) {
                    $errores[] = "Error procesando archivo $archivo: " . $e->getMessage();
                    error_log("ImagenesController: Error procesando $archivo: " . $e->getMessage());
                }
            }

            $resultado = [
                'imagenes_asignadas' => $imagenesAsignadas,
                'imagenes_no_encontradas' => $imagenesNoEncontradas,
                'errores' => $errores,
                'total_archivos' => count($archivos)
            ];

            error_log("ImagenesController: Proceso completado - Asignadas: $imagenesAsignadas, No encontradas: $imagenesNoEncontradas");

            Response::success($resultado, 'Escaneo de imágenes completado');

        } catch (Exception $e) {
            error_log("ImagenesController: Error en escaneo: " . $e->getMessage());
            Response::serverError('Error en el escaneo de imágenes: ' . $e->getMessage());
        }
    }

    /**
     * Obtiene todos los archivos de imagen de una carpeta
     */
    private function obtenerArchivosImagen($carpeta) {
        $archivos = [];
        $extensionesPermitidas = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
        
        if ($handle = opendir($carpeta)) {
            while (false !== ($archivo = readdir($handle))) {
                if ($archivo != "." && $archivo != "..") {
                    $extension = strtolower(pathinfo($archivo, PATHINFO_EXTENSION));
                    if (in_array($extension, $extensionesPermitidas)) {
                        $archivos[] = $archivo;
                    }
                }
            }
            closedir($handle);
        }
        
        return $archivos;
    }

    /**
     * Extrae el código del producto del nombre del archivo
     * Asume que el código está al inicio del nombre del archivo
     */
    private function extraerCodigoDelNombre($nombreArchivo) {
        // Remover la extensión
        $nombreSinExtension = pathinfo($nombreArchivo, PATHINFO_FILENAME);
        
        // Buscar números al inicio del nombre (1-5 dígitos)
        if (preg_match('/^(\d{1,5})/', $nombreSinExtension, $matches)) {
            return $matches[1];
        }
        
        return null;
    }

    /**
     * Busca un producto por su código
     */
    private function buscarProductoPorCodigo($codigo) {
        $query = "SELECT " . PRODUCTO_ID . ", " . PRODUCTO_CODIGO . ", " . PRODUCTO_NOMBRE . " 
                 FROM " . TABLE_PRODUCTOS . " 
                 WHERE " . PRODUCTO_CODIGO . " = ?";
        
        $stmt = $this->db->prepare($query);
        $stmt->execute([$codigo]);
        
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    /**
     * Verifica si una imagen ya está asignada a un producto
     */
    private function imagenYaAsignada($productoId, $nombreArchivo) {
        $query = "SELECT COUNT(*) as total 
                 FROM " . TABLE_IMAGENES_PRODUCTO . " 
                 WHERE " . IMAGEN_PRODUCTO_ID . " = ? AND " . IMAGEN_NOMBRE_ARCHIVO . " = ?";
        
        $stmt = $this->db->prepare($query);
        $stmt->execute([$productoId, $nombreArchivo]);
        
        $resultado = $stmt->fetch(PDO::FETCH_ASSOC);
        return $resultado['total'] > 0;
    }

    /**
     * Asigna una imagen a un producto
     */
    private function asignarImagenAProducto($productoId, $nombreArchivo, $rutaRelativa) {
        // Verificar si el producto ya tiene una imagen principal
        $query = "SELECT COUNT(*) as total 
                 FROM " . TABLE_IMAGENES_PRODUCTO . " 
                 WHERE " . IMAGEN_PRODUCTO_ID . " = ? AND " . IMAGEN_ES_PRINCIPAL . " = 1";
        
        $stmt = $this->db->prepare($query);
        $stmt->execute([$productoId]);
        $resultado = $stmt->fetch(PDO::FETCH_ASSOC);
        
        $esPrincipal = ($resultado['total'] == 0) ? 1 : 0; // Primera imagen será principal
        
        // Obtener el siguiente orden
        $query = "SELECT MAX(" . IMAGEN_ORDEN . ") as max_orden 
                 FROM " . TABLE_IMAGENES_PRODUCTO . " 
                 WHERE " . IMAGEN_PRODUCTO_ID . " = ?";
        
        $stmt = $this->db->prepare($query);
        $stmt->execute([$productoId]);
        $resultado = $stmt->fetch(PDO::FETCH_ASSOC);
        
        $orden = ($resultado['max_orden'] ?? -1) + 1;
        
        // Insertar la imagen
        $query = "INSERT INTO " . TABLE_IMAGENES_PRODUCTO . " 
                 (" . IMAGEN_PRODUCTO_ID . ", " . IMAGEN_NOMBRE_ARCHIVO . ", " . IMAGEN_RUTA . ", " . 
                 IMAGEN_ES_PRINCIPAL . ", " . IMAGEN_ORDEN . ") 
                 VALUES (?, ?, ?, ?, ?)";
        
        $stmt = $this->db->prepare($query);
        $stmt->execute([$productoId, $nombreArchivo, $rutaRelativa, $esPrincipal, $orden]);
        
        return $this->db->lastInsertId();
    }

    /**
     * Obtiene estadísticas de imágenes
     */
    public function obtenerEstadisticas() {
        try {
            // Total de productos
            $query = "SELECT COUNT(*) as total FROM " . TABLE_PRODUCTOS;
            $stmt = $this->db->prepare($query);
            $stmt->execute();
            $totalProductos = $stmt->fetch(PDO::FETCH_ASSOC)['total'];
            
            // Productos con imágenes
            $query = "SELECT COUNT(DISTINCT " . IMAGEN_PRODUCTO_ID . ") as total 
                     FROM " . TABLE_IMAGENES_PRODUCTO;
            $stmt = $this->db->prepare($query);
            $stmt->execute();
            $productosConImagenes = $stmt->fetch(PDO::FETCH_ASSOC)['total'];
            
            // Total de imágenes
            $query = "SELECT COUNT(*) as total FROM " . TABLE_IMAGENES_PRODUCTO;
            $stmt = $this->db->prepare($query);
            $stmt->execute();
            $totalImagenes = $stmt->fetch(PDO::FETCH_ASSOC)['total'];
            
            // Archivos en carpeta
            $archivosEnCarpeta = count($this->obtenerArchivosImagen($this->carpetaImagenes));
            
            $estadisticas = [
                'total_productos' => $totalProductos,
                'productos_con_imagenes' => $productosConImagenes,
                'productos_sin_imagenes' => $totalProductos - $productosConImagenes,
                'total_imagenes_asignadas' => $totalImagenes,
                'archivos_en_carpeta' => $archivosEnCarpeta,
                'porcentaje_cobertura' => $totalProductos > 0 ? round(($productosConImagenes / $totalProductos) * 100, 2) : 0
            ];
            
            Response::success($estadisticas, 'Estadísticas obtenidas exitosamente');
            
        } catch (Exception $e) {
            Response::serverError('Error al obtener estadísticas: ' . $e->getMessage());
        }
    }

    /**
     * Limpia imágenes huérfanas (imágenes en BD que no existen en carpeta)
     */
    public function limpiarImagenesHuerfanas() {
        try {
            $imagenesEliminadas = 0;
            $errores = [];
            
            // Obtener todas las imágenes de la BD
            $query = "SELECT " . IMAGEN_ID . ", " . IMAGEN_PRODUCTO_ID . ", " . IMAGEN_NOMBRE_ARCHIVO . ", " . IMAGEN_RUTA . " 
                     FROM " . TABLE_IMAGENES_PRODUCTO;
            $stmt = $this->db->prepare($query);
            $stmt->execute();
            $imagenesBD = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            foreach ($imagenesBD as $imagen) {
                $rutaCompleta = $this->carpetaImagenes . $imagen[IMAGEN_NOMBRE_ARCHIVO];
                
                if (!file_exists($rutaCompleta)) {
                    // Eliminar de la BD
                    $query = "DELETE FROM " . TABLE_IMAGENES_PRODUCTO . " WHERE " . IMAGEN_ID . " = ?";
                    $stmt = $this->db->prepare($query);
                    $stmt->execute([$imagen[IMAGEN_ID]]);
                    
                    $imagenesEliminadas++;
                    error_log("ImagenesController: Imagen huérfana eliminada: " . $imagen[IMAGEN_NOMBRE_ARCHIVO]);
                }
            }
            
            $resultado = [
                'imagenes_eliminadas' => $imagenesEliminadas,
                'errores' => $errores
            ];
            
            Response::success($resultado, 'Limpieza de imágenes huérfanas completada');
            
        } catch (Exception $e) {
            Response::serverError('Error en limpieza de imágenes: ' . $e->getMessage());
        }
    }
}
?>

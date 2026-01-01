<?php
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/config/constants.php';
require_once __DIR__ . '/utils/Response.php';
require_once __DIR__ . '/controllers/ImagenesController.php';

try {
    echo "=== PRUEBA DEL CONTROLADOR DE IMÁGENES EN HOSTING ===\n";
    
    $controller = new ImagenesController();
    
    // 1. Verificar que la carpeta existe
    $carpetaImagenes = __DIR__ . '/imagenes_productos/';
    echo "Carpeta de imágenes: $carpetaImagenes\n";
    echo "¿Existe la carpeta?: " . (is_dir($carpetaImagenes) ? '✅ SÍ' : '❌ NO') . "\n";
    
    if (is_dir($carpetaImagenes)) {
        echo "¿Es legible?: " . (is_readable($carpetaImagenes) ? '✅ SÍ' : '❌ NO') . "\n";
    }
    
    // 2. Verificar archivos en la carpeta
    $archivos = [];
    if (is_dir($carpetaImagenes)) {
        $extensionesPermitidas = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
        
        if ($handle = opendir($carpetaImagenes)) {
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
    }
    
    echo "Archivos de imagen encontrados: " . count($archivos) . "\n";
    if (count($archivos) > 0) {
        echo "Archivos:\n";
        foreach ($archivos as $archivo) {
            echo "  - $archivo\n";
        }
    }
    
    // 3. Verificar productos en la base de datos
    $database = new Database();
    $conn = $database->getConnection();
    
    $stmt = $conn->prepare("SELECT COUNT(*) as total FROM " . TABLE_PRODUCTOS);
    $stmt->execute();
    $totalProductos = $stmt->fetch(PDO::FETCH_ASSOC)['total'];
    
    echo "Total de productos en BD: $totalProductos\n";
    
    // 4. Verificar productos con códigos
    $stmt = $conn->prepare("SELECT COUNT(*) as total FROM " . TABLE_PRODUCTOS . " WHERE " . PRODUCTO_CODIGO . " IS NOT NULL AND " . PRODUCTO_CODIGO . " != ''");
    $stmt->execute();
    $productosConCodigo = $stmt->fetch(PDO::FETCH_ASSOC)['total'];
    
    echo "Productos con código: $productosConCodigo\n";
    
    // 5. Mostrar algunos productos de ejemplo
    $stmt = $conn->prepare("SELECT " . PRODUCTO_CODIGO . ", " . PRODUCTO_NOMBRE . " FROM " . TABLE_PRODUCTOS . " WHERE " . PRODUCTO_CODIGO . " IS NOT NULL LIMIT 5");
    $stmt->execute();
    $productosEjemplo = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo "Ejemplos de productos:\n";
    foreach ($productosEjemplo as $producto) {
        echo "  - Código: " . $producto[PRODUCTO_CODIGO] . " | Nombre: " . $producto[PRODUCTO_NOMBRE] . "\n";
    }
    
    // 6. Verificar tabla de imágenes
    $stmt = $conn->prepare("SELECT COUNT(*) as total FROM " . TABLE_IMAGENES_PRODUCTO);
    $stmt->execute();
    $totalImagenes = $stmt->fetch(PDO::FETCH_ASSOC)['total'];
    
    echo "Total de imágenes en BD: $totalImagenes\n";
    
    // 7. Probar extracción de códigos
    echo "\n=== PRUEBA DE EXTRACCIÓN DE CÓDIGOS ===\n";
    $nombresPrueba = ['2677.jpg', '2542_producto.png', '12345_imagen.jpeg', 'producto_123.jpg', 'IMG_123.jpg'];
    
    foreach ($nombresPrueba as $nombre) {
        $codigo = preg_match('/^(\d{1,5})/', pathinfo($nombre, PATHINFO_FILENAME), $matches) ? $matches[1] : null;
        echo "Archivo: $nombre → Código extraído: " . ($codigo ?: 'NO ENCONTRADO') . "\n";
    }
    
    // 8. Probar escaneo si hay archivos
    if (count($archivos) > 0) {
        echo "\n=== PROBANDO ESCANEO ===\n";
        try {
            // Capturar la salida del método
            ob_start();
            $controller->escanearYAsignarImagenes();
            $output = ob_get_clean();
            
            echo "✅ Escaneo completado\n";
            echo "Salida del método:\n$output\n";
            
            // Verificar si se insertaron imágenes
            $stmt = $conn->prepare("SELECT COUNT(*) as total FROM " . TABLE_IMAGENES_PRODUCTO);
            $stmt->execute();
            $totalImagenesDespues = $stmt->fetch(PDO::FETCH_ASSOC)['total'];
            
            echo "Imágenes en BD después del escaneo: $totalImagenesDespues\n";
            
            if ($totalImagenesDespues > $totalImagenes) {
                echo "✅ Se insertaron " . ($totalImagenesDespues - $totalImagenes) . " nuevas imágenes\n";
            } else {
                echo "❌ No se insertaron nuevas imágenes\n";
            }
            
        } catch (Exception $e) {
            echo "❌ Error en escaneo: " . $e->getMessage() . "\n";
            echo "Trace: " . $e->getTraceAsString() . "\n";
        }
    } else {
        echo "\n⚠️ No hay archivos para escanear. Coloca algunas imágenes en la carpeta para probar.\n";
    }
    
    // 9. Probar estadísticas
    echo "\n=== PROBANDO ESTADÍSTICAS ===\n";
    try {
        ob_start();
        $controller->obtenerEstadisticas();
        $output = ob_get_clean();
        
        echo "✅ Estadísticas obtenidas\n";
        echo "Salida:\n$output\n";
        
    } catch (Exception $e) {
        echo "❌ Error en estadísticas: " . $e->getMessage() . "\n";
    }
    
} catch (Exception $e) {
    echo "Error general: " . $e->getMessage() . "\n";
    echo "Trace: " . $e->getTraceAsString() . "\n";
}
?>

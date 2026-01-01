<?php
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/config/constants.php';

try {
    echo "=== DIAGNÓSTICO DEL HOSTING ===\n";
    
    // 1. Verificar conexión a la base de datos
    echo "1. Probando conexión a la base de datos...\n";
    $database = new Database();
    $conn = $database->getConnection();
    echo "✅ Conexión exitosa\n";
    
    // 2. Verificar que las tablas existen
    echo "\n2. Verificando tablas...\n";
    $stmt = $conn->prepare("SHOW TABLES LIKE '" . TABLE_PRODUCTOS . "'");
    $stmt->execute();
    $tablaProductos = $stmt->fetch();
    echo "Tabla productos: " . ($tablaProductos ? '✅ Existe' : '❌ No existe') . "\n";
    
    $stmt = $conn->prepare("SHOW TABLES LIKE '" . TABLE_IMAGENES_PRODUCTO . "'");
    $stmt->execute();
    $tablaImagenes = $stmt->fetch();
    echo "Tabla imagenes_producto: " . ($tablaImagenes ? '✅ Existe' : '❌ No existe') . "\n";
    
    // 3. Verificar estructura de la tabla imagenes_producto
    if ($tablaImagenes) {
        echo "\n3. Estructura de la tabla imagenes_producto:\n";
        $stmt = $conn->prepare("DESCRIBE " . TABLE_IMAGENES_PRODUCTO);
        $stmt->execute();
        $columnas = $stmt->fetchAll(PDO::FETCH_ASSOC);
        foreach ($columnas as $columna) {
            echo "  - " . $columna['Field'] . " (" . $columna['Type'] . ")\n";
        }
    }
    
    // 4. Verificar productos en la base de datos
    echo "\n4. Verificando productos...\n";
    $stmt = $conn->prepare("SELECT COUNT(*) as total FROM " . TABLE_PRODUCTOS);
    $stmt->execute();
    $totalProductos = $stmt->fetch(PDO::FETCH_ASSOC)['total'];
    echo "Total productos: $totalProductos\n";
    
    // 5. Verificar productos con códigos
    $stmt = $conn->prepare("SELECT COUNT(*) as total FROM " . TABLE_PRODUCTOS . " WHERE " . PRODUCTO_CODIGO . " IS NOT NULL AND " . PRODUCTO_CODIGO . " != ''");
    $stmt->execute();
    $productosConCodigo = $stmt->fetch(PDO::FETCH_ASSOC)['total'];
    echo "Productos con código: $productosConCodigo\n";
    
    // 6. Verificar imágenes existentes
    echo "\n5. Verificando imágenes en la base de datos...\n";
    $stmt = $conn->prepare("SELECT COUNT(*) as total FROM " . TABLE_IMAGENES_PRODUCTO);
    $stmt->execute();
    $totalImagenes = $stmt->fetch(PDO::FETCH_ASSOC)['total'];
    echo "Total imágenes en BD: $totalImagenes\n";
    
    // 7. Verificar carpeta de imágenes
    echo "\n6. Verificando carpeta de imágenes...\n";
    $carpetaImagenes = __DIR__ . '/imagenes_productos/';
    echo "Ruta de carpeta: $carpetaImagenes\n";
    echo "¿Existe?: " . (is_dir($carpetaImagenes) ? '✅ SÍ' : '❌ NO') . "\n";
    
    if (is_dir($carpetaImagenes)) {
        echo "¿Es legible?: " . (is_readable($carpetaImagenes) ? '✅ SÍ' : '❌ NO') . "\n";
        echo "¿Es escribible?: " . (is_writable($carpetaImagenes) ? '✅ SÍ' : '❌ NO') . "\n";
        
        // Contar archivos
        $archivos = [];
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
        
        echo "Archivos de imagen encontrados: " . count($archivos) . "\n";
        if (count($archivos) > 0) {
            echo "Primeros 5 archivos:\n";
            for ($i = 0; $i < min(5, count($archivos)); $i++) {
                echo "  - " . $archivos[$i] . "\n";
            }
        }
    }
    
    // 8. Probar inserción manual
    echo "\n7. Probando inserción manual...\n";
    try {
        // Buscar un producto para probar
        $stmt = $conn->prepare("SELECT " . PRODUCTO_ID . ", " . PRODUCTO_CODIGO . " FROM " . TABLE_PRODUCTOS . " WHERE " . PRODUCTO_CODIGO . " IS NOT NULL LIMIT 1");
        $stmt->execute();
        $producto = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($producto) {
            echo "Producto de prueba: ID=" . $producto[PRODUCTO_ID] . ", Código=" . $producto[PRODUCTO_CODIGO] . "\n";
            
            // Intentar insertar una imagen de prueba
            $query = "INSERT INTO " . TABLE_IMAGENES_PRODUCTO . " 
                     (" . IMAGEN_PRODUCTO_ID . ", " . IMAGEN_NOMBRE_ARCHIVO . ", " . IMAGEN_RUTA . ", " . 
                     IMAGEN_ES_PRINCIPAL . ", " . IMAGEN_ORDEN . ") 
                     VALUES (?, ?, ?, ?, ?)";
            
            $stmt = $conn->prepare($query);
            $resultado = $stmt->execute([
                $producto[PRODUCTO_ID], 
                'test.jpg', 
                'imagenes_productos/test.jpg', 
                1, 
                0
            ]);
            
            if ($resultado) {
                echo "✅ Inserción manual exitosa\n";
                
                // Verificar que se insertó
                $stmt = $conn->prepare("SELECT COUNT(*) as total FROM " . TABLE_IMAGENES_PRODUCTO . " WHERE " . IMAGEN_PRODUCTO_ID . " = ?");
                $stmt->execute([$producto[PRODUCTO_ID]]);
                $count = $stmt->fetch(PDO::FETCH_ASSOC)['total'];
                echo "Imágenes para este producto: $count\n";
                
                // Limpiar la inserción de prueba
                $stmt = $conn->prepare("DELETE FROM " . TABLE_IMAGENES_PRODUCTO . " WHERE " . IMAGEN_PRODUCTO_ID . " = ? AND " . IMAGEN_NOMBRE_ARCHIVO . " = 'test.jpg'");
                $stmt->execute([$producto[PRODUCTO_ID]]);
                echo "✅ Inserción de prueba eliminada\n";
                
            } else {
                echo "❌ Error en inserción manual\n";
                print_r($stmt->errorInfo());
            }
        } else {
            echo "❌ No hay productos para probar\n";
        }
        
    } catch (Exception $e) {
        echo "❌ Error en prueba de inserción: " . $e->getMessage() . "\n";
    }
    
    // 9. Verificar permisos de PHP
    echo "\n8. Información del sistema:\n";
    echo "PHP version: " . phpversion() . "\n";
    echo "Usuario PHP: " . (function_exists('posix_getpwuid') ? posix_getpwuid(posix_geteuid())['name'] : 'No disponible') . "\n";
    echo "Directorio actual: " . getcwd() . "\n";
    echo "Permisos de escritura en directorio actual: " . (is_writable('.') ? '✅ SÍ' : '❌ NO') . "\n";
    
} catch (Exception $e) {
    echo "❌ Error general: " . $e->getMessage() . "\n";
    echo "Trace: " . $e->getTraceAsString() . "\n";
}
?>

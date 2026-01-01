<?php
/**
 * Script de diagnóstico para analizar archivos Excel y comparar su estructura
 * para la importación por rubro
 */

require_once __DIR__ . '/vendor/autoload.php';

function analizarExcel($archivo, $nombreArchivo) {
    echo "\n=== ANÁLISIS DE: $nombreArchivo ===\n";
    echo "Archivo: $archivo\n";
    
    if (!file_exists($archivo)) {
        echo "ERROR: El archivo no existe\n";
        return;
    }
    
    try {
        $spreadsheet = \PhpOffice\PhpSpreadsheet\IOFactory::load($archivo);
        $worksheet = $spreadsheet->getActiveSheet();
        
        $highestRow = $worksheet->getHighestRow();
        $highestColumn = $worksheet->getHighestColumn();
        
        echo "Total de filas: $highestRow\n";
        echo "Columna más alta: $highestColumn\n\n";
        
        // Analizar las primeras 20 filas en detalle
        $maxFilasAnalizar = min(20, $highestRow);
        echo "=== PRIMERAS $maxFilasAnalizar FILAS ===\n";
        
        for ($row = 1; $row <= $maxFilasAnalizar; $row++) {
            $columnaA = trim($worksheet->getCell('A' . $row)->getValue() ?? '');
            $columnaB = trim($worksheet->getCell('B' . $row)->getValue() ?? '');
            $columnaC = trim($worksheet->getCell('C' . $row)->getValue() ?? '');
            $columnaD = trim($worksheet->getCell('D' . $row)->getValue() ?? '');
            $columnaE = trim($worksheet->getCell('E' . $row)->getValue() ?? '');
            $columnaF = trim($worksheet->getCell('F' . $row)->getValue() ?? '');
            
            // Detectar tipo de fila según la lógica del controlador (NUEVA VERSIÓN)
            $tipoFila = '';
            $esRubro = false;
            $esProducto = false;
            $esProveedor = false;
            $esSubrubro = false;
            
            // Lógica del controlador: Detectar rubro
            if (!empty($columnaA) && empty($columnaB) && !is_numeric($columnaA)) {
                // Verificar si es un proveedor/familia
                if (preg_match('/(S\.R\.L\.|S\.A\.|S\.A\.C\.I\.|LTD\.|INC\.)/i', $columnaA)) {
                    $tipoFila = 'PROVEEDOR';
                    $esProveedor = true;
                } else {
                    // Verificar si tiene el prefijo "RUBRO "
                    $tienePrefijoRubro = preg_match('/^rubro\s+/i', $columnaA);
                    if ($tienePrefijoRubro) {
                        $tipoFila = 'RUBRO_PRINCIPAL';
                        $esRubro = true;
                    } else {
                        $tipoFila = 'SUBRUBRO';
                        $esSubrubro = true;
                    }
                }
            }
            // Lógica del controlador: Detectar producto
            elseif (is_numeric($columnaA) && !empty($columnaB) && !empty($columnaF)) {
                $tipoFila = 'PRODUCTO';
                $esProducto = true;
            } else {
                $tipoFila = 'OTRO';
            }
            
            echo sprintf(
                "Fila %3d [%s]: A='%s' | B='%s' | C='%s' | D='%s' | E='%s' | F='%s'\n",
                $row,
                $tipoFila,
                substr($columnaA, 0, 30),
                substr($columnaB, 0, 30),
                substr($columnaC, 0, 30),
                substr($columnaD, 0, 30),
                substr($columnaE, 0, 30),
                substr($columnaF, 0, 30)
            );
            
            // Mostrar detalles adicionales
            if ($esProveedor) {
                echo "  -> Detectado como PROVEEDOR/FAMILIA (será ignorado)\n";
            } elseif ($esRubro) {
                $nombreRubro = preg_replace('/^rubro\s+/i', '', $columnaA);
                echo "  -> Detectado como RUBRO PRINCIPAL: '$nombreRubro'\n";
            } elseif ($esSubrubro) {
                echo "  -> Detectado como SUBRUBRO (se mantendrá el rubro principal actual)\n";
            } elseif ($esProducto) {
                echo "  -> Detectado como PRODUCTO (A numérico, B tiene texto, F tiene precio)\n";
            } else {
                echo "  -> NO detectado como rubro ni producto\n";
                if (!empty($columnaA)) {
                    echo "     A no vacía, es numérico: " . (is_numeric($columnaA) ? 'SÍ' : 'NO') . "\n";
                }
                if (!empty($columnaB)) {
                    echo "     B no vacía\n";
                }
                if (empty($columnaF)) {
                    echo "     F está vacía\n";
                }
            }
        }
        
        // Contar rubros y productos detectados (NUEVA LÓGICA)
        echo "\n=== CONTEO TOTAL (NUEVA LÓGICA) ===\n";
        $rubrosDetectados = 0;
        $productosDetectados = 0;
        $proveedoresIgnorados = 0;
        $subrubrosIgnorados = 0;
        $rubroActual = '';
        
        for ($row = 1; $row <= $highestRow; $row++) {
            $columnaA = trim($worksheet->getCell('A' . $row)->getValue() ?? '');
            $columnaB = trim($worksheet->getCell('B' . $row)->getValue() ?? '');
            $columnaF = trim($worksheet->getCell('F' . $row)->getValue() ?? '');
            
            // Detectar rubro
            if (!empty($columnaA) && empty($columnaB) && !is_numeric($columnaA)) {
                // Verificar si es un proveedor/familia
                if (preg_match('/(S\.R\.L\.|S\.A\.|S\.A\.C\.I\.|LTD\.|INC\.)/i', $columnaA)) {
                    $proveedoresIgnorados++;
                } else {
                    // Verificar si tiene el prefijo "RUBRO "
                    $tienePrefijoRubro = preg_match('/^rubro\s+/i', $columnaA);
                    if ($tienePrefijoRubro) {
                        // Es un rubro principal
                        $nombreRubro = preg_replace('/^rubro\s+/i', '', $columnaA);
                        $rubroActual = $nombreRubro;
                        $rubrosDetectados++;
                    } else {
                        // Es un subrubro
                        if (empty($rubroActual)) {
                            // Si no hay rubro principal previo, usar este como rubro principal
                            $rubroActual = $columnaA;
                            $rubrosDetectados++;
                        } else {
                            // Es un subrubro, mantener el rubro principal actual
                            $subrubrosIgnorados++;
                        }
                    }
                }
            }
            // Detectar producto
            elseif (is_numeric($columnaA) && !empty($columnaB) && !empty($columnaF)) {
                if (!empty($rubroActual)) {
                    $productosDetectados++;
                }
            }
        }
        
        echo "Rubros principales detectados: $rubrosDetectados\n";
        echo "Productos detectados: $productosDetectados\n";
        echo "Proveedores ignorados: $proveedoresIgnorados\n";
        echo "Subrubros ignorados: $subrubrosIgnorados\n";
        
        // Verificar problemas comunes
        echo "\n=== VERIFICACIÓN DE PROBLEMAS ===\n";
        $problemas = [];
        
        // Verificar si hay productos sin rubro asignado
        $productosSinRubro = 0;
        $rubroActual = '';
        for ($row = 1; $row <= $highestRow; $row++) {
            $columnaA = trim($worksheet->getCell('A' . $row)->getValue() ?? '');
            $columnaB = trim($worksheet->getCell('B' . $row)->getValue() ?? '');
            $columnaF = trim($worksheet->getCell('F' . $row)->getValue() ?? '');
            
            if (!empty($columnaA) && empty($columnaB) && !is_numeric($columnaA)) {
                $rubroActual = $columnaA;
            } elseif (is_numeric($columnaA) && !empty($columnaB) && !empty($columnaF)) {
                if (empty($rubroActual)) {
                    $productosSinRubro++;
                }
            }
        }
        
        if ($productosSinRubro > 0) {
            $problemas[] = "Hay $productosSinRubro productos sin rubro asignado (antes del primer rubro)";
        }
        
        // Verificar si hay filas que parecen productos pero no cumplen todas las condiciones
        $productosIncompletos = 0;
        for ($row = 1; $row <= $highestRow; $row++) {
            $columnaA = trim($worksheet->getCell('A' . $row)->getValue() ?? '');
            $columnaB = trim($worksheet->getCell('B' . $row)->getValue() ?? '');
            $columnaF = trim($worksheet->getCell('F' . $row)->getValue() ?? '');
            
            // Si parece un producto (A numérico, B tiene texto) pero F está vacía
            if (is_numeric($columnaA) && !empty($columnaB) && empty($columnaF)) {
                $productosIncompletos++;
            }
        }
        
        if ($productosIncompletos > 0) {
            $problemas[] = "Hay $productosIncompletos productos con código y descripción pero sin precio en columna F";
        }
        
        if (empty($problemas)) {
            echo "No se detectaron problemas comunes.\n";
        } else {
            foreach ($problemas as $problema) {
                echo "⚠️  $problema\n";
            }
        }
        
    } catch (Exception $e) {
        echo "ERROR al leer el archivo: " . $e->getMessage() . "\n";
    }
}

// Analizar ambos archivos
$archivo1 = __DIR__ . '/../Quesos completo.XLS';
$archivo2 = __DIR__ . '/../precios fiambres 06-11.XLS';

analizarExcel($archivo1, 'Quesos completo.XLS');
analizarExcel($archivo2, 'precios fiambres 06-11.XLS');

echo "\n=== FIN DEL ANÁLISIS ===\n";
?>


<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/constants.php';
require_once __DIR__ . '/../utils/Response.php';

class ImportProductosPorRubroController {
    private $db;

    public function __construct() {
        $database = new Database();
        $this->db = $database->getConnection();
    }

    /**
     * Función para escribir logs en un archivo personalizado
     */
    private function escribirLog($mensaje) {
        $logFile = __DIR__ . '/../../logs/import_debug.log';
        $logDir = dirname($logFile);
        
        // Crear directorio si no existe
        if (!is_dir($logDir)) {
            mkdir($logDir, 0777, true);
        }
        
        $timestamp = date('Y-m-d H:i:s');
        $logMessage = "[$timestamp] $mensaje" . PHP_EOL;
        
        // Escribir al archivo de log personalizado
        file_put_contents($logFile, $logMessage, FILE_APPEND | LOCK_EX);
        
        // También escribir al log del sistema
        error_log($mensaje);
    }

    public function importarProductos($archivo, $familiaId = null, $rubroId = null, $duplicadosAccion = 'actualizar') {
        try {
            $this->escribirLog("=== INICIO DE IMPORTACIÓN POR RUBRO ===");
            $this->escribirLog("Archivo: $archivo");
            $this->escribirLog("Familia ID: " . ($familiaId ?? 'null'));
            $this->escribirLog("Rubro ID: " . ($rubroId ?? 'null'));
            $this->escribirLog("Acción duplicados: $duplicadosAccion");

            if (!file_exists($archivo)) {
                throw new Exception('El archivo no existe');
            }

            $extension = strtolower(pathinfo($archivo, PATHINFO_EXTENSION));
            
            if (!in_array($extension, ['xlsx', 'xls', 'csv'])) {
                throw new Exception('Formato de archivo no soportado');
            }

            // Verificar que la familia existe
            if ($familiaId !== null) {
                $familiaExiste = $this->verificarCategoriaExiste($familiaId);
                if (!$familiaExiste) {
                    throw new Exception('La familia seleccionada no existe');
                }
            }

            // Si se especifica un rubro, verificar que existe
            if ($rubroId !== null) {
                $rubroExiste = $this->verificarCategoriaExiste($rubroId);
                if (!$rubroExiste) {
                    throw new Exception('El rubro seleccionado no existe');
                }
            }

            // Obtener productos existentes en la familia/rubro ANTES de procesar el Excel
            $productosExistentes = [];
            if ($familiaId !== null) {
                $productosExistentes = $this->obtenerProductosActivosPorFamilia($familiaId, $rubroId);
                $this->escribirLog("Productos existentes en familia $familiaId: " . count($productosExistentes));
            }

            $productosImportados = 0;
            $productosActualizados = 0;
            $productosReactivados = 0;
            $productosDesactivados = 0;
            $rubrosCreados = 0;
            $errores = [];
            $codigosEnExcel = [];

            if ($extension === 'csv') {
                $datos = $this->leerCSV($archivo);
            } else {
                $datos = $this->leerExcel($archivo);
            }

            $this->escribirLog("Total de filas leídas: " . count($datos));

            // Procesar el Excel para detectar rubros y productos
            $rubrosDetectados = [];
            $productosDetectados = [];
            $rubroActual = '';

            foreach ($datos as $index => $fila) {
                if ($index === 0) {
                    continue; // Omitir cabecera
                }

                $columnaA = trim($fila[0] ?? '');
                $columnaB = trim($fila[1] ?? '');
                $columnaF = trim($fila[5] ?? '');

                // Detectar rubro
                if (!empty($columnaA) && !$columnaB && !is_numeric($columnaA)) {
                    // Verificar si es un proveedor/familia (contiene S.R.L., S.A., etc.) y ignorarlo
                    // Buscar al inicio, en medio o al final de la cadena
                    if (preg_match('/(S\.R\.L\.|S\.A\.|S\.A\.C\.I\.|LTD\.|INC\.)/i', $columnaA)) {
                        $this->escribirLog("Ignorando proveedor/familia: $columnaA");
                        continue;
                    }
                    
                    // Verificar si tiene el prefijo "RUBRO " (en mayúsculas o minúsculas)
                    $tienePrefijoRubro = preg_match('/^rubro\s+/i', $columnaA);
                    
                    if ($tienePrefijoRubro) {
                        // Es un rubro principal - limpiar el prefijo
                        $nombreRubro = preg_replace('/^rubro\s+/i', '', $columnaA);
                        $rubroActual = $nombreRubro;
                        $rubrosDetectados[] = $nombreRubro;
                        $this->escribirLog("Rubro principal detectado: $nombreRubro");
                    } else {
                        // Es un subrubro - mantener el rubro principal actual
                        // Solo actualizar si no hay rubro actual asignado
                        if (empty($rubroActual)) {
                            // Si no hay rubro principal previo, usar este como rubro principal
                            $rubroActual = $columnaA;
                            $rubrosDetectados[] = $columnaA;
                            $this->escribirLog("Rubro detectado (sin prefijo, primer rubro): $columnaA");
                        } else {
                            // Es un subrubro, mantener el rubro principal actual
                            $this->escribirLog("Subrubro detectado (ignorado): $columnaA - Manteniendo rubro principal: $rubroActual");
                        }
                    }
                }
                // Detectar producto
                elseif (is_numeric($columnaA) && $columnaB && $columnaF) {
                    // Solo procesar productos si hay un rubro asignado
                    if (!empty($rubroActual)) {
                        $producto = [
                            'codigo' => $columnaA,
                            'descripcion' => $columnaB,
                            'precio' => $this->limpiarPrecio($columnaF),
                            'rubro' => $rubroActual
                        ];
                        $productosDetectados[] = $producto;
                        $codigosEnExcel[] = $columnaA;
                        $this->escribirLog("Producto detectado: {$producto['codigo']} - {$producto['descripcion']} - Rubro: {$producto['rubro']}");
                    } else {
                        $this->escribirLog("Producto ignorado (sin rubro asignado): {$columnaA} - {$columnaB}");
                    }
                }
            }

            $this->escribirLog("Rubros detectados: " . implode(', ', $rubrosDetectados));
            $this->escribirLog("Productos detectados: " . count($productosDetectados));

            // Crear rubros si no existen
            $rubrosCreados = $this->crearRubros($rubrosDetectados, $familiaId);

            // Procesar productos
            foreach ($productosDetectados as $producto) {
                try {
                    $resultado = $this->procesarProducto($producto, $familiaId, $duplicadosAccion);
                    
                    switch ($resultado['accion']) {
                        case 'creado':
                            $productosImportados++;
                            break;
                        case 'actualizado':
                            $productosActualizados++;
                            break;
                        case 'reactivado':
                            $productosReactivados++;
                            break;
                    }
                } catch (Exception $e) {
                    $errores[] = "Error procesando producto {$producto['codigo']}: " . $e->getMessage();
                    $this->escribirLog("Error procesando producto {$producto['codigo']}: " . $e->getMessage());
                }
            }

            // Marcar como sin stock los productos existentes que no están en el Excel
            if ($familiaId !== null) {
                $productosDesactivados = $this->marcarProductosSinStock($productosExistentes, $codigosEnExcel);
            }

            $this->escribirLog("=== FIN DE IMPORTACIÓN ===");
            $this->escribirLog("Productos importados: $productosImportados");
            $this->escribirLog("Productos actualizados: $productosActualizados");
            $this->escribirLog("Productos reactivados: $productosReactivados");
            $this->escribirLog("Productos desactivados: $productosDesactivados");
            $this->escribirLog("Rubros creados: $rubrosCreados");

            // Preparar respuesta
            $respuesta = [
                'success' => true,
                'data' => [
                    'productos_importados' => $productosImportados,
                    'productos_actualizados' => $productosActualizados,
                    'productos_reactivados' => $productosReactivados,
                    'productos_desactivados' => $productosDesactivados,
                    'rubros_creados' => $rubrosCreados,
                    'total_procesados' => $productosImportados + $productosActualizados + $productosReactivados,
                    'errores' => $errores
                ]
            ];

            Response::success($respuesta['data'], 'Importación completada exitosamente');

        } catch (Exception $e) {
            $this->escribirLog("ERROR: " . $e->getMessage());
            Response::serverError('Error en la importación: ' . $e->getMessage());
        }
    }

    private function crearRubros($rubrosDetectados, $familiaId) {
        $rubrosCreados = 0;
        
        foreach ($rubrosDetectados as $nombreRubro) {
            if (empty($nombreRubro)) continue;
            
            // Verificar si el rubro ya existe
            $stmt = $this->db->prepare("SELECT id FROM categorias WHERE nombre = ? AND parent_id = ?");
            $stmt->execute([$nombreRubro, $familiaId]);
            
            if ($stmt->rowCount() === 0) {
                // Crear el rubro (descripcion NULL por defecto)
                $stmt = $this->db->prepare("INSERT INTO categorias (nombre, descripcion, parent_id) VALUES (?, ?, ?)");
                $stmt->execute([$nombreRubro, null, $familiaId]);
                $rubrosCreados++;
                $this->escribirLog("Rubro creado: $nombreRubro");
            }
        }
        
        return $rubrosCreados;
    }

    private function procesarProducto($producto, $familiaId, $duplicadosAccion) {
        // Buscar el rubro del producto
        $stmt = $this->db->prepare("SELECT id FROM categorias WHERE nombre = ? AND parent_id = ?");
        $stmt->execute([$producto['rubro'], $familiaId]);
        $rubroId = $stmt->fetchColumn();

        if (!$rubroId) {
            throw new Exception("No se encontró el rubro: {$producto['rubro']}");
        }

        // Buscar producto existente por código
        $stmt = $this->db->prepare("SELECT id, estado FROM productos WHERE codigo = ?");
        $stmt->execute([$producto['codigo']]);
        $productoExistente = $stmt->fetch();

        if ($productoExistente) {
            // Producto existe
            if ($duplicadosAccion === 'saltar') {
                return ['accion' => 'saltado'];
            }

            // Actualizar producto existente
            $stmt = $this->db->prepare("
                UPDATE productos 
                SET nombre = ?, precio = ?, categoria_id = ?, estado = ?
                WHERE codigo = ?
            ");
            $stmt->execute([
                $producto['descripcion'],
                $producto['precio'],
                $rubroId,
                ESTADO_ACTIVO,
                $producto['codigo']
            ]);

            return ['accion' => ($productoExistente['estado'] === ESTADO_ACTIVO) ? 'actualizado' : 'reactivado'];
        } else {
            // Crear nuevo producto
            $stmt = $this->db->prepare("
                INSERT INTO productos (codigo, nombre, precio, categoria_id, estado)
                VALUES (?, ?, ?, ?, ?)
            ");
            $stmt->execute([
                $producto['codigo'],
                $producto['descripcion'],
                $producto['precio'],
                $rubroId,
                ESTADO_ACTIVO
            ]);

            return ['accion' => 'creado'];
        }
    }

    private function marcarProductosSinStock($productosExistentes, $codigosEnExcel) {
        $productosDesactivados = 0;
        
        foreach ($productosExistentes as $producto) {
            if (!in_array($producto['codigo'], $codigosEnExcel)) {
                $stmt = $this->db->prepare("UPDATE productos SET estado = ? WHERE id = ?");
                $stmt->execute([ESTADO_INACTIVO, $producto['id']]);
                $productosDesactivados++;
                $this->escribirLog("Producto marcado como sin stock: {$producto['codigo']} - {$producto['nombre']}");
            }
        }
        
        return $productosDesactivados;
    }

    private function obtenerProductosActivosPorFamilia($familiaId, $rubroId = null) {
        $sql = "
            SELECT p.id, p.codigo, p.nombre, p.precio, p.estado
            FROM productos p
            INNER JOIN categorias c ON p.categoria_id = c.id
            WHERE c.parent_id = ? AND p.estado = '" . ESTADO_ACTIVO . "'
        ";
        
        $params = [$familiaId];
        
        if ($rubroId !== null) {
            $sql .= " AND c.id = ?";
            $params[] = $rubroId;
        }
        
        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    private function verificarCategoriaExiste($categoriaId) {
        $stmt = $this->db->prepare("SELECT id FROM categorias WHERE id = ?");
        $stmt->execute([$categoriaId]);
        return $stmt->rowCount() > 0;
    }

    private function limpiarPrecio($precio) {
        // Remover símbolos de moneda y espacios
        $precio = preg_replace('/[^\d,.-]/', '', $precio);
        // Reemplazar coma por punto para decimales
        $precio = str_replace(',', '.', $precio);
        return floatval($precio);
    }

    private function leerExcel($archivo) {
        // Dejar que PhpSpreadsheet detecte el formato (XLS/XLSX)
        $spreadsheet = \PhpOffice\PhpSpreadsheet\IOFactory::load($archivo);
        $worksheet = $spreadsheet->getActiveSheet();
        
        $data = [];
        $highestRow = $worksheet->getHighestRow();
        $highestColumn = $worksheet->getHighestColumn();
        
        for ($row = 1; $row <= $highestRow; $row++) {
            $rowData = [];
            for ($col = 'A'; $col <= $highestColumn; $col++) {
                $cellValue = $worksheet->getCell($col . $row)->getValue();
                $rowData[] = $cellValue;
            }
            $data[] = $rowData;
        }
        
        return $data;
    }

    private function leerCSV($archivo) {
        $data = [];
        if (($handle = fopen($archivo, "r")) !== FALSE) {
            while (($row = fgetcsv($handle, 1000, ",")) !== FALSE) {
                $data[] = $row;
            }
            fclose($handle);
        }
        return $data;
    }
}
?>

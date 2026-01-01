<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/constants.php';
require_once __DIR__ . '/../utils/Response.php';

class ImportProductosPorCategoriaController {
    private $db;

    public function __construct() {
        $database = new Database();
        $this->db = $database->getConnection();
    }

    public function importarProductos($archivo, $categoriaId = null, $duplicadosAccion = 'actualizar') {
        try {
            error_log("ImportController: Archivo recibido: " . $archivo);
            error_log("ImportController: Categoría ID: " . ($categoriaId ?? 'null'));
            error_log("ImportController: Acción duplicados: " . $duplicadosAccion);

            if (!file_exists($archivo)) {
                throw new Exception('El archivo no existe');
            }

            $extension = strtolower(pathinfo($archivo, PATHINFO_EXTENSION));
            error_log("ImportController: Extensión del archivo: " . $extension);
            
            if (!in_array($extension, ['xlsx', 'xls', 'csv'])) {
                throw new Exception('Formato de archivo no soportado');
            }

            if ($categoriaId !== null) {
                $categoriaExiste = $this->verificarCategoriaExiste($categoriaId);
                if (!$categoriaExiste) {
                    throw new Exception('La categoría seleccionada no existe');
                }
            }

            $productosImportados = 0;
            $productosActualizados = 0;
            $errores = [];

            if ($extension === 'csv') {
                $datos = $this->leerCSV($archivo);
            } else {
                $datos = $this->leerExcel($archivo);
            }

            error_log("ImportController: Total de filas leídas: " . count($datos));

            foreach ($datos as $index => $fila) {
                if ($index === 0) {
                    error_log("ImportController: Omitiendo cabecera: " . implode(" | ", $fila));
                    continue;
                }

                error_log("ImportController: Procesando fila " . ($index + 1) . " de " . count($datos));
                
                $this->procesarProductosEnFila(
                    $fila,
                    $index,
                    $categoriaId,
                    $duplicadosAccion,
                    $productosImportados,
                    $productosActualizados,
                    $errores
                );
            }

            $resultado = [
                'importados' => $productosImportados,
                'actualizados' => $productosActualizados,
                'errores' => $errores,
                'total_procesados' => count($datos) - 1
            ];

            error_log("ImportController: Resultado final - Importados: $productosImportados, Actualizados: $productosActualizados, Errores: " . count($errores));

            Response::success($resultado, 'Importación completada');
        } catch (Exception $e) {
            error_log("ImportController: Error en importación: " . $e->getMessage());
            Response::serverError('Error en la importación: ' . $e->getMessage());
        }
    }

    private function leerCSV($archivo) {
        $datos = [];
        if (($handle = fopen($archivo, "r")) !== FALSE) {
            while (($fila = fgetcsv($handle, 1000, ",")) !== FALSE) {
                // Si la fila tiene más de 3 columnas, intentar reconstruirla
                if (count($fila) > 3) {
                    $filaReconstruida = $this->reconstruirFilaCSV($fila);
                    $datos[] = $filaReconstruida;
                } else {
                    $datos[] = $fila;
                }
            }
            fclose($handle);
        }
        return $datos;
    }

    private function reconstruirFilaCSV($fila) {
        // Si tenemos más de 3 columnas, significa que hay comas en las descripciones
        // Estrategia: código está en la primera columna, precio está en la última columna
        // Todo lo demás es descripción
        
        $codigo = trim($fila[0] ?? '');
        $precio = trim(end($fila) ?? '');
        
        // Reconstruir la descripción con todas las columnas del medio
        $descripcion = '';
        for ($i = 1; $i < count($fila) - 1; $i++) {
            if (!empty(trim($fila[$i]))) {
                $descripcion .= (empty($descripcion) ? '' : ', ') . trim($fila[$i]);
            }
        }
        
        error_log("ImportController: Fila reconstruida - Código: '$codigo', Descripción: '$descripcion', Precio: '$precio'");
        
        return [$codigo, $descripcion, $precio];
    }

    private function leerExcel($archivo) {
        try {
            require_once __DIR__ . '/../vendor/autoload.php';
            $spreadsheet = \PhpOffice\PhpSpreadsheet\IOFactory::load($archivo);
            $worksheet = $spreadsheet->getActiveSheet();
            $datos = $worksheet->toArray();

            while (end($datos) && empty(array_filter(end($datos)))) {
                array_pop($datos);
            }
            return $datos;
        } catch (Exception $e) {
            return $this->leerCSV($archivo);
        }
    }

    private function limpiarPrecio($precio) {
        $precio = trim($precio);
        if (empty($precio)) return 0;
        
        // Remover $ y espacios
        $precio = str_replace(['$', ' '], '', $precio);
        
        // Estrategia: contar las comas y puntos para determinar el formato
        $numComas = substr_count($precio, ',');
        $numPuntos = substr_count($precio, '.');
        
        if ($numComas > 0 && $numPuntos > 0) {
            // Formato: 2,508.10 (coma como separador de miles, punto como decimal)
            $precio = str_replace(',', '', $precio); // Remover comas de miles
        } else if ($numComas > 0 && $numPuntos == 0) {
            // Formato: 4515,05 (coma como separador decimal)
            $precio = str_replace(',', '.', $precio); // Convertir coma decimal a punto
        } else if ($numComas == 0 && $numPuntos > 0) {
            // Formato: 4515.05 (punto como separador decimal)
            // No hacer nada, ya está bien
        } else {
            // Sin separadores decimales o formato desconocido
            // No hacer nada
        }
        
        // Remover cualquier caracter no numérico excepto punto
        $precio = preg_replace('/[^0-9.]/', '', $precio);
        
        // Validar que sea un número válido
        if (!is_numeric($precio)) {
            return 0;
        }
        
        // Asegurar que tenga máximo 2 decimales y retornar como string para preservar precisión
        return number_format((float)$precio, 2, '.', '');
    }

    private function buscarProductoPorCodigo($codigo) {
        $query = "SELECT " . PRODUCTO_ID . " FROM " . TABLE_PRODUCTOS . " WHERE codigo = ?";
        $stmt = $this->db->prepare($query);
        $stmt->execute([$codigo]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    private function crearProducto($codigo, $nombre, $descripcion, $precio, $categoriaId = null) {
        if ($categoriaId === null) {
            $categoriaId = $this->obtenerCategoriaPorDefecto();
        }

        $query = "INSERT INTO " . TABLE_PRODUCTOS . " 
                 (codigo, " . PRODUCTO_NOMBRE . ", " . PRODUCTO_DESCRIPCION . ", " . PRODUCTO_PRECIO . ", 
                  " . PRODUCTO_CATEGORIA_ID . ", " . PRODUCTO_ESTADO . ", " . PRODUCTO_CREATED_AT . ", " . PRODUCTO_UPDATED_AT . ") 
                 VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())";

        $stmt = $this->db->prepare($query);
        $stmt->execute([
            $codigo,
            $nombre,
            $descripcion,
            $precio,
            $categoriaId,
            ESTADO_ACTIVO
        ]);
    }

    private function actualizarProducto($id, $nombre, $descripcion, $precio) {
        $query = "UPDATE " . TABLE_PRODUCTOS . " 
                 SET " . PRODUCTO_NOMBRE . " = ?, " . PRODUCTO_DESCRIPCION . " = ?, " . PRODUCTO_PRECIO . " = ?, 
                     " . PRODUCTO_UPDATED_AT . " = NOW() 
                 WHERE " . PRODUCTO_ID . " = ?";
        $stmt = $this->db->prepare($query);
        $stmt->execute([$nombre, $descripcion, $precio, $id]);
    }

    private function procesarProductosEnFila($fila, $index, $categoriaId, $duplicadosAccion, &$productosImportados, &$productosActualizados, &$errores) {
        try {
            // Debug: Log de la fila completa
            error_log("ImportController: Procesando fila " . ($index + 1) . " - Datos: " . implode(' | ', array_map('trim', $fila)));

            // Si la fila tiene exactamente 3 columnas, procesar directamente
            if (count($fila) === 3) {
                $codigo = trim($fila[0] ?? '');
                $descripcion = trim($fila[1] ?? '');
                $precio = trim($fila[2] ?? '');
                
                error_log("ImportController: Procesando fila con 3 columnas - Código: '$codigo', Desc: '$descripcion', Precio: '$precio'");
                
                if (!empty($codigo) && $this->esCodigoProducto($codigo)) {
                    if (!empty($descripcion) && $this->esDescripcionProducto($descripcion)) {
                        if (!empty($precio) && $this->esPrecio($precio)) {
                            $this->procesarProductoIndividual(
                                $codigo,
                                $descripcion,
                                $precio,
                                $index,
                                1,
                                $categoriaId,
                                $duplicadosAccion,
                                $productosImportados,
                                $productosActualizados,
                                $errores
                            );
                        } else {
                            error_log("ImportController: Precio inválido en fila " . ($index + 1) . ": '$precio'");
                        }
                    } else {
                        error_log("ImportController: Descripción inválida en fila " . ($index + 1) . ": '$descripcion'");
                    }
                } else {
                    error_log("ImportController: Código inválido en fila " . ($index + 1) . ": '$codigo'");
                }
            } else {
                error_log("ImportController: Fila " . ($index + 1) . " no tiene 3 columnas, tiene " . count($fila) . " columnas");
            }
        } catch (Exception $e) {
            $errores[] = "Fila " . ($index + 1) . ": " . $e->getMessage();
        }
    }

    private function esCodigoProducto($valor) {
        // Excluir encabezados comunes
        if (preg_match('/^(código|codigo|descripción|descripcion|precio|total|subtotal|fecha|página|producto|item|nro|numero)$/i', $valor)) {
            return false;
        }
        
        // Código debe ser un número de 1 a 5 dígitos (incluyendo ceros al inicio)
        if (preg_match('/^[0-9]{1,5}$/', $valor)) {
            // Verificar que no sea solo ceros
            if (intval($valor) > 0) {
                return true;
            }
        }
        
        return false;
    }

    private function esDescripcionProducto($valor) {
        // Excluir valores muy cortos
        if (strlen($valor) < 3) return false;
        
        // Excluir encabezados comunes
        if (preg_match('/^(código|codigo|descripción|descripcion|precio|total|subtotal|fecha|página|producto|item|nro|numero)$/i', $valor)) {
            return false;
        }
        
        // Excluir precios (que empiezan con $)
        if (preg_match('/^\$/', $valor)) return false;
        
        // Excluir códigos (solo números)
        if (preg_match('/^[0-9]+$/', $valor)) return false;
        
        // Debe contener al menos una letra (para ser una descripción válida)
        if (!preg_match('/[a-zA-Z]/', $valor)) return false;
        
        // Si contiene comas, verificar que no sea solo números separados por comas
        if (strpos($valor, ',') !== false) {
            // Si solo contiene números, comas y espacios, no es una descripción
            if (preg_match('/^[0-9,\s]+$/', $valor)) {
                return false;
            }
        }
        
        return true;
    }

    private function esPrecio($valor) {
        $valor = trim($valor);
        
        // Debe empezar con $ y contener al menos un número
        // Acepta formato argentino con comas como separador decimal
        if (!preg_match('/^\$\s*[0-9]+([.,][0-9]+)?$/', $valor)) {
            return false;
        }
        
        // Verificar que el precio sea mayor a 0
        $precioLimpio = $this->limpiarPrecio($valor);
        if ($precioLimpio <= 0) {
            return false;
        }
        
        return true;
    }

    private function procesarProductoIndividual($codigo, $descripcion, $precio, $index, $columna, $categoriaId, $duplicadosAccion, &$productosImportados, &$productosActualizados, &$errores) {
        try {
            $precioLimpio = $this->limpiarPrecio($precio);
            
            error_log("ImportController: Procesando producto individual - Código: '$codigo', Desc: '$descripcion', Precio original: '$precio', Precio limpio: '$precioLimpio'");

            // Validar datos
            if (empty($codigo)) {
                error_log("ImportController: Código vacío, saltando producto");
                return;
            }
            
            if (empty($descripcion)) {
                error_log("ImportController: Descripción vacía para código '$codigo', saltando producto");
                return;
            }
            
            if (empty($precioLimpio) || $precioLimpio <= 0) {
                error_log("ImportController: Precio inválido '$precioLimpio' para código '$codigo', saltando producto");
                return;
            }

            $nombre = substr($descripcion, 0, 50);
            $productoExistente = $this->buscarProductoPorCodigo($codigo);

            if ($productoExistente) {
                if ($duplicadosAccion === 'actualizar') {
                    error_log("ImportController: Actualizando producto existente con código: '$codigo'");
                    $this->actualizarProducto($productoExistente['id'], $nombre, $descripcion, $precioLimpio);
                    $productosActualizados++;
                } else {
                    error_log("ImportController: Saltando producto duplicado con código: '$codigo'");
                }
            } else {
                error_log("ImportController: Creando nuevo producto con código: '$codigo'");
                $this->crearProducto($codigo, $nombre, $descripcion, $precioLimpio, $categoriaId);
                $productosImportados++;
            }
        } catch (Exception $e) {
            $errorMsg = "Fila " . ($index + 1) . " - Columna " . $columna . ": " . $e->getMessage();
            $errores[] = $errorMsg;
            error_log("ImportController: Error procesando producto: " . $errorMsg);
        }
    }

    private function verificarCategoriaExiste($categoriaId) {
        $query = "SELECT " . CATEGORIA_ID . " FROM " . TABLE_CATEGORIAS . " WHERE " . CATEGORIA_ID . " = ?";
        $stmt = $this->db->prepare($query);
        $stmt->execute([$categoriaId]);
        $result = $stmt->fetch(PDO::FETCH_ASSOC);
        return $result !== false;
    }

    private function obtenerCategoriaPorDefecto() {
        $query = "SELECT " . CATEGORIA_ID . " FROM " . TABLE_CATEGORIAS . " LIMIT 1";
        $stmt = $this->db->prepare($query);
        $stmt->execute();
        $result = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($result) {
            return $result[CATEGORIA_ID];
        } else {
            $query = "INSERT INTO " . TABLE_CATEGORIAS . " (" . CATEGORIA_NOMBRE . ", " . CATEGORIA_DESCRIPCION . ") VALUES (?, ?)";
            $stmt = $this->db->prepare($query);
            $stmt->execute(['General', 'Categoría general para productos importados']);
            return $this->db->lastInsertId();
        }
    }
}
?>

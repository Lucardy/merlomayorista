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

    public function importarProductos($archivo, $categoriaId = null, $duplicadosAccion = 'actualizar') {
        try {
            $this->escribirLog("=== INICIO DE IMPORTACIÓN ===");
            $this->escribirLog("ImportController: Archivo recibido: " . $archivo);
            $this->escribirLog("ImportController: Categoría ID: " . ($categoriaId ?? 'null'));
            $this->escribirLog("ImportController: Acción duplicados: " . $duplicadosAccion);
            error_log("ImportController: Tipo de duplicados_accion: " . gettype($duplicadosAccion));
            error_log("ImportController: Valor exacto de duplicados_accion: '" . $duplicadosAccion . "'");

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

            // Obtener productos existentes en la categoría ANTES de procesar el Excel
            $productosExistentesEnCategoria = [];
            if ($categoriaId !== null) {
                $productosExistentesEnCategoria = $this->obtenerProductosActivosPorCategoria($categoriaId);
                $this->escribirLog("=== PRODUCTOS EXISTENTES EN CATEGORÍA $categoriaId ===");
                $this->escribirLog("Total productos activos encontrados: " . count($productosExistentesEnCategoria));
                foreach ($productosExistentesEnCategoria as $prod) {
                    $this->escribirLog("Producto existente - ID: {$prod['id']}, Código: '{$prod['codigo']}', Nombre: '{$prod['nombre']}'");
                }
            }

            $productosImportados = 0;
            $productosActualizados = 0;
            $productosReactivados = 0;
            $productosDesactivados = 0;
            $errores = [];
            $codigosEnExcel = []; // Para rastrear qué códigos están en el Excel

            if ($extension === 'csv') {
                $datos = $this->leerCSV($archivo);
            } else {
                $datos = $this->leerExcel($archivo);
            }

            error_log("ImportController: Total de filas leídas: " . count($datos));
            $this->escribirLog("Total de filas leídas: " . count($datos));

            // Procesar cada fila individualmente sin transacciones globales
            // (más robusto para diferentes configuraciones de hosting)
            foreach ($datos as $index => $fila) {
                if ($index === 0) {
                    error_log("ImportController: Omitiendo cabecera: " . implode(" | ", $fila));
                    $this->escribirLog("Omitiendo cabecera: " . implode(" | ", $fila));
                    continue;
                }

                error_log("ImportController: Procesando fila " . ($index + 1) . " de " . count($datos));
                $this->escribirLog("=== PROCESANDO FILA " . ($index + 1) . " DE " . count($datos) . " ===");
                
                $productosAntes = $productosImportados + $productosActualizados;
                
                $this->procesarProductosEnFila(
                    $fila,
                    $index,
                    $categoriaId,
                    $duplicadosAccion,
                    $productosImportados,
                    $productosActualizados,
                    $productosReactivados,
                    $errores,
                    $codigosEnExcel
                );
                
                $productosDespues = $productosImportados + $productosActualizados;
                $productosEnEstaFila = $productosDespues - $productosAntes;
                
                $this->escribirLog("Fila " . ($index + 1) . " procesada - Productos procesados en esta fila: $productosEnEstaFila");
                $this->escribirLog("Total acumulado - Importados: $productosImportados, Actualizados: $productosActualizados");
            }

            // Desactivar productos que no estuvieron en el Excel
            if ($categoriaId !== null && !empty($productosExistentesEnCategoria)) {
                $this->escribirLog("=== PROCESO DE DESACTIVACIÓN ===");
                $this->escribirLog("Productos existentes en categoría: " . count($productosExistentesEnCategoria));
                $this->escribirLog("Códigos encontrados en Excel: " . count($codigosEnExcel));
                $this->escribirLog("Códigos en Excel: " . implode(', ', $codigosEnExcel));
                
                $productosDesactivados = $this->desactivarProductosFaltantes($productosExistentesEnCategoria, $codigosEnExcel);
                error_log("ImportController: Productos desactivados: $productosDesactivados");
            }

            $resultado = [
                'importados' => $productosImportados,
                'actualizados' => $productosActualizados,
                'reactivados' => $productosReactivados,
                'desactivados' => $productosDesactivados,
                'errores' => $errores,
                'total_procesados' => count($datos) - 1
            ];

            error_log("ImportController: Resultado final - Importados: $productosImportados, Actualizados: $productosActualizados, Reactivados: $productosReactivados, Desactivados: $productosDesactivados, Errores: " . count($errores));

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
        error_log("ImportController: Ejecutando query: " . $query . " con código: '$codigo'");
        $stmt = $this->db->prepare($query);
        $stmt->execute([$codigo]);
        $result = $stmt->fetch(PDO::FETCH_ASSOC);
        error_log("ImportController: Resultado de búsqueda para código '$codigo': " . ($result ? "ENCONTRADO (ID: {$result['id']})" : "NO ENCONTRADO"));
        return $result;
    }

    private function crearProducto($codigo, $nombre, $descripcion, $precio, $categoriaId = null) {
        if ($categoriaId === null) {
            $categoriaId = $this->obtenerCategoriaPorDefecto();
        }

        $query = "INSERT INTO " . TABLE_PRODUCTOS . " 
                 (codigo, " . PRODUCTO_NOMBRE . ", " . PRODUCTO_DESCRIPCION . ", " . PRODUCTO_PRECIO . ", 
                  " . PRODUCTO_CATEGORIA_ID . ", " . PRODUCTO_ESTADO . ", " . PRODUCTO_CREATED_AT . ", " . PRODUCTO_UPDATED_AT . ") 
                 VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())";

        error_log("ImportController: Ejecutando INSERT - Query: " . $query);
        error_log("ImportController: Parámetros INSERT - Código: '$codigo', Nombre: '$nombre', Descripción: '$descripcion', Precio: $precio, Categoría: $categoriaId, Estado: " . ESTADO_ACTIVO);

        $stmt = $this->db->prepare($query);
        $result = $stmt->execute([
            $codigo,
            $nombre,
            $descripcion,
            $precio,
            $categoriaId,
            ESTADO_ACTIVO
        ]);

        error_log("ImportController: Resultado de INSERT - Filas afectadas: " . $stmt->rowCount());
        error_log("ImportController: INSERT exitoso: " . ($result ? "SÍ" : "NO"));
        
        if (!$result) {
            $errorInfo = $stmt->errorInfo();
            error_log("ImportController: Error en INSERT - " . print_r($errorInfo, true));
            throw new Exception("Error al crear producto: " . $errorInfo[2]);
        }

        $nuevoId = $this->db->lastInsertId();
        error_log("ImportController: Producto creado con ID: $nuevoId");
        $this->escribirLog("✅ Producto creado exitosamente - ID: $nuevoId, Código: '$codigo', Nombre: '$nombre'");
    }

    private function actualizarProducto($id, $nombre, $descripcion, $precio, $categoriaId = null) {
        if ($categoriaId !== null) {
            $query = "UPDATE " . TABLE_PRODUCTOS . " 
                     SET " . PRODUCTO_NOMBRE . " = ?, " . PRODUCTO_DESCRIPCION . " = ?, " . PRODUCTO_PRECIO . " = ?, 
                         " . PRODUCTO_CATEGORIA_ID . " = ?, " . PRODUCTO_UPDATED_AT . " = NOW() 
                     WHERE " . PRODUCTO_ID . " = ?";
            
            error_log("ImportController: Ejecutando UPDATE con categoría - Query: " . $query);
            error_log("ImportController: Parámetros UPDATE - ID: $id, Nombre: '$nombre', Descripción: '$descripcion', Precio: $precio, Categoría: $categoriaId");
            
            $stmt = $this->db->prepare($query);
            $result = $stmt->execute([$nombre, $descripcion, $precio, $categoriaId, $id]);
        } else {
            $query = "UPDATE " . TABLE_PRODUCTOS . " 
                     SET " . PRODUCTO_NOMBRE . " = ?, " . PRODUCTO_DESCRIPCION . " = ?, " . PRODUCTO_PRECIO . " = ?, 
                         " . PRODUCTO_UPDATED_AT . " = NOW() 
                     WHERE " . PRODUCTO_ID . " = ?";
            
            error_log("ImportController: Ejecutando UPDATE sin categoría - Query: " . $query);
            error_log("ImportController: Parámetros UPDATE - ID: $id, Nombre: '$nombre', Descripción: '$descripcion', Precio: $precio");
            
            $stmt = $this->db->prepare($query);
            $result = $stmt->execute([$nombre, $descripcion, $precio, $id]);
        }
        
        error_log("ImportController: Resultado de UPDATE - Filas afectadas: " . $stmt->rowCount());
        error_log("ImportController: UPDATE exitoso: " . ($result ? "SÍ" : "NO"));
        
        if (!$result) {
            $errorInfo = $stmt->errorInfo();
            error_log("ImportController: Error en UPDATE - " . print_r($errorInfo, true));
            throw new Exception("Error al actualizar producto: " . $errorInfo[2]);
        }

        $this->escribirLog("✅ Producto actualizado exitosamente - ID: $id, Nombre: '$nombre'");
    }

    private function procesarProductosEnFila($fila, $index, $categoriaId, $duplicadosAccion, &$productosImportados, &$productosActualizados, &$productosReactivados, &$errores, &$codigosEnExcel) {
        try {
            // Debug: Log de la fila completa
            error_log("ImportController: Procesando fila " . ($index + 1) . " - Datos: " . implode(' | ', array_map('trim', $fila)));
            $this->escribirLog("Procesando fila " . ($index + 1) . " - Datos: " . implode(' | ', array_map('trim', $fila)));

            // Buscar inteligentemente todos los grupos de productos en la fila
            $gruposProductos = $this->detectarGruposProductos($fila);
            
            error_log("ImportController: Encontrados " . count($gruposProductos) . " grupos de productos en fila " . ($index + 1));
            $this->escribirLog("Encontrados " . count($gruposProductos) . " grupos de productos en fila " . ($index + 1));
            
            if (count($gruposProductos) == 0) {
                $this->escribirLog("⚠️ No se encontraron grupos de productos en fila " . ($index + 1) . " - Saltando fila");
                return;
            }
            
            foreach ($gruposProductos as $grupoIndex => $grupo) {
                error_log("ImportController: Procesando grupo " . ($grupoIndex + 1) . " - Código: '{$grupo['codigo']}', Desc: '{$grupo['descripcion']}', Precio: '{$grupo['precio']}'");
                $this->escribirLog("Procesando grupo " . ($grupoIndex + 1) . " - Código: '{$grupo['codigo']}', Desc: '{$grupo['descripcion']}', Precio: '{$grupo['precio']}'");
                
                $this->procesarProductoIndividual(
                    $grupo['codigo'],
                    $grupo['descripcion'],
                    $grupo['precio'],
                    $index,
                    $grupoIndex + 1,
                    $categoriaId,
                    $duplicadosAccion,
                    $productosImportados,
                    $productosActualizados,
                    $productosReactivados,
                    $errores,
                    $codigosEnExcel
                );
            }
        } catch (Exception $e) {
            $errorMsg = "Fila " . ($index + 1) . ": " . $e->getMessage();
            $errores[] = $errorMsg;
            error_log("ImportController: Error procesando fila: " . $errorMsg);
            $this->escribirLog("Error procesando fila: " . $errorMsg);
        }
    }

    private function detectarGruposProductos($fila) {
        $grupos = [];
        $totalColumnas = count($fila);
        
        error_log("ImportController: Analizando " . $totalColumnas . " columnas para detectar grupos de productos");
        $this->escribirLog("Analizando " . $totalColumnas . " columnas para detectar grupos de productos");
        
        // Escanear todas las columnas buscando códigos de producto
        for ($i = 0; $i < $totalColumnas; $i++) {
            $codigo = trim($fila[$i] ?? '');
            
            $this->escribirLog("Columna $i: '$codigo' - Es código producto: " . ($this->esCodigoProducto($codigo) ? 'SÍ' : 'NO'));
            
            // Si encontramos un código válido, buscar su descripción y precio
            if (!empty($codigo) && $this->esCodigoProducto($codigo)) {
                error_log("ImportController: Código encontrado en columna $i: '$codigo'");
                $this->escribirLog("✅ Código encontrado en columna $i: '$codigo'");
                
                $grupo = $this->buscarDescripcionYPrecio($fila, $i, $codigo);
                if ($grupo) {
                    $grupos[] = $grupo;
                    error_log("ImportController: Grupo completo encontrado - Código: '{$grupo['codigo']}', Desc: '{$grupo['descripcion']}', Precio: '{$grupo['precio']}'");
                    $this->escribirLog("✅ Grupo completo encontrado - Código: '{$grupo['codigo']}', Desc: '{$grupo['descripcion']}', Precio: '{$grupo['precio']}'");
                } else {
                    $this->escribirLog("❌ Grupo incompleto para código '$codigo'");
                }
            }
        }
        
        $this->escribirLog("Total grupos detectados: " . count($grupos));
        return $grupos;
    }

    private function buscarDescripcionYPrecio($fila, $columnaCodigo, $codigo) {
        $totalColumnas = count($fila);
        $descripcion = '';
        $precio = '';
        
        error_log("ImportController: Buscando descripción y precio para código '$codigo' en columna $columnaCodigo");
        
        // Buscar descripción: puede estar en la siguiente columna o en las siguientes
        for ($i = $columnaCodigo + 1; $i < $totalColumnas; $i++) {
            $valor = trim($fila[$i] ?? '');
            
            // Si encontramos un precio, paramos de buscar descripción
            if (!empty($valor) && $this->esPrecio($valor)) {
                $precio = $valor;
                error_log("ImportController: Precio encontrado en columna $i: '$precio'");
                break;
            }
            
            // Si encontramos otro código, paramos (es otro producto)
            if (!empty($valor) && $this->esCodigoProducto($valor)) {
                error_log("ImportController: Otro código encontrado en columna $i: '$valor', parando búsqueda");
                break;
            }
            
            // Si es una descripción válida, la agregamos
            if (!empty($valor) && $this->esDescripcionProducto($valor)) {
                if (!empty($descripcion)) {
                    $descripcion .= ' - ' . $valor; // Concatenar múltiples descripciones
                } else {
                    $descripcion = $valor;
                }
                error_log("ImportController: Descripción encontrada en columna $i: '$valor'");
            }
        }
        
        // Si no encontramos precio después del código, buscar en las columnas siguientes
        if (empty($precio)) {
            error_log("ImportController: No se encontró precio después del código, buscando en toda la fila");
            for ($i = $columnaCodigo + 1; $i < $totalColumnas; $i++) {
                $valor = trim($fila[$i] ?? '');
                if (!empty($valor) && $this->esPrecio($valor)) {
                    $precio = $valor;
                    error_log("ImportController: Precio encontrado en búsqueda secundaria, columna $i: '$precio'");
                    break;
                }
            }
        }
        
        // Validar que tenemos todos los datos necesarios
        if (!empty($codigo) && !empty($descripcion) && !empty($precio)) {
            error_log("ImportController: Grupo completo encontrado - Código: '$codigo', Desc: '$descripcion', Precio: '$precio'");
            return [
                'codigo' => $codigo,
                'descripcion' => $descripcion,
                'precio' => $precio
            ];
        }
        
        error_log("ImportController: Grupo incompleto para código '$codigo' - Desc: '$descripcion', Precio: '$precio'");
        return null;
    }

    private function esCodigoProducto($valor) {
        $valor = trim($valor);
        
        // Excluir valores vacíos
        if (empty($valor)) {
            return false;
        }
        
        // Excluir encabezados comunes
        if (preg_match('/^(código|codigo|descripción|descripcion|precio|total|subtotal|fecha|página|producto|item|nro|numero|cantidad|stock|marca|proveedor)$/i', $valor)) {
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
        $valor = trim($valor);
        
        // Excluir valores vacíos o muy cortos
        if (empty($valor) || strlen($valor) < 2) return false;
        
        // Excluir encabezados comunes
        if (preg_match('/^(código|codigo|descripción|descripcion|precio|total|subtotal|fecha|página|producto|item|nro|numero|cantidad|stock|marca|proveedor)$/i', $valor)) {
            return false;
        }
        
        // Excluir precios (que empiezan con $)
        if (preg_match('/^\$/', $valor)) return false;
        
        // Excluir códigos (números de 1 a 5 dígitos)
        if (preg_match('/^[0-9]{1,5}$/', $valor)) return false;
        
        // Excluir valores que son solo números
        if (preg_match('/^[0-9]+$/', $valor)) return false;
        
        // Debe contener al menos una letra o caracteres especiales comunes en descripciones
        if (!preg_match('/[a-zA-ZáéíóúÁÉÍÓÚñÑ]/', $valor)) return false;
        
        // Si contiene comas, verificar que no sea solo números separados por comas
        if (strpos($valor, ',') !== false) {
            // Si solo contiene números, comas y espacios, no es una descripción
            if (preg_match('/^[0-9,\s]+$/', $valor)) {
                return false;
            }
        }
        
        // Excluir valores que parecen ser fechas
        if (preg_match('/^\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}$/', $valor)) return false;
        
        return true;
    }

    private function esPrecio($valor) {
        $valor = trim($valor);
        
        // Excluir valores vacíos
        if (empty($valor)) {
            return false;
        }
        
        // Excluir encabezados
        if (preg_match('/^(código|codigo|descripción|descripcion|precio|total|subtotal|fecha|página|producto|item|nro|numero|cantidad|stock|marca|proveedor)$/i', $valor)) {
            return false;
        }
        
        // Debe empezar con $ y contener al menos un número
        // Acepta formato argentino con comas como separador decimal
        // También acepta espacios después del $
        // Acepta comas como separadores de miles (formato argentino)
        if (!preg_match('/^\$\s*[0-9,]+([.,][0-9]+)?$/', $valor)) {
            return false;
        }
        
        // Verificar que el precio sea mayor a 0
        $precioLimpio = $this->limpiarPrecio($valor);
        if ($precioLimpio <= 0) {
            return false;
        }
        
        return true;
    }

    private function procesarProductoIndividual($codigo, $descripcion, $precio, $index, $columna, $categoriaId, $duplicadosAccion, &$productosImportados, &$productosActualizados, &$productosReactivados, &$errores, &$codigosEnExcel) {
        try {
            $precioLimpio = $this->limpiarPrecio($precio);
            
            error_log("ImportController: Procesando producto individual - Código: '$codigo', Desc: '$descripcion', Precio original: '$precio', Precio limpio: '$precioLimpio'");
            error_log("ImportController: Acción para duplicados: '$duplicadosAccion'");
            $this->escribirLog("🔄 Procesando producto individual - Código: '$codigo', Desc: '$descripcion', Precio original: '$precio', Precio limpio: '$precioLimpio'");

            // Validar datos
            if (empty($codigo)) {
                error_log("ImportController: Código vacío, saltando producto");
                $this->escribirLog("❌ Código vacío, saltando producto");
                return;
            }
            
            if (empty($descripcion)) {
                error_log("ImportController: Descripción vacía para código '$codigo', saltando producto");
                $this->escribirLog("❌ Descripción vacía para código '$codigo', saltando producto");
                return;
            }
            
            if (empty($precioLimpio) || $precioLimpio <= 0) {
                error_log("ImportController: Precio inválido '$precioLimpio' para código '$codigo', saltando producto");
                $this->escribirLog("❌ Precio inválido '$precioLimpio' para código '$codigo', saltando producto");
                return;
            }

            $nombre = substr($descripcion, 0, 50);
            $productoExistente = $this->buscarProductoPorCodigo($codigo);

            error_log("ImportController: Búsqueda de producto existente para código '$codigo' - Resultado: " . ($productoExistente ? "ENCONTRADO (ID: {$productoExistente['id']})" : "NO ENCONTRADO"));
            $this->escribirLog("🔍 Búsqueda de producto existente para código '$codigo' - Resultado: " . ($productoExistente ? "ENCONTRADO (ID: {$productoExistente['id']})" : "NO ENCONTRADO"));

            $operacionExitosa = false;

            if ($productoExistente) {
                $this->escribirLog("🔄 Producto existente encontrado - ID: {$productoExistente['id']}, Código: '$codigo'");
                
                if ($duplicadosAccion === 'actualizar') {
                    $this->escribirLog("📝 Acción: actualizar producto existente");
                    
                    // Obtener datos actuales del producto para comparar
                    $query = "SELECT nombre, descripcion, precio, estado, categoria_id FROM " . TABLE_PRODUCTOS . " WHERE " . PRODUCTO_ID . " = ?";
                    $stmt = $this->db->prepare($query);
                    $stmt->execute([$productoExistente['id']]);
                    $productoActual = $stmt->fetch(PDO::FETCH_ASSOC);
                    
                    error_log("ImportController: === COMPARACIÓN PARA CÓDIGO '$codigo' ===");
                    error_log("ImportController: DATOS ACTUALES - Nombre: '{$productoActual['nombre']}', Descripción: '{$productoActual['descripcion']}', Precio: {$productoActual['precio']}, Estado: {$productoActual['estado']}, Categoría: {$productoActual['categoria_id']}");
                    error_log("ImportController: DATOS NUEVOS - Nombre: '$nombre', Descripción: '$descripcion', Precio: $precioLimpio, Categoría: $categoriaId");
                    
                    $this->escribirLog("📊 DATOS ACTUALES - Nombre: '{$productoActual['nombre']}', Descripción: '{$productoActual['descripcion']}', Precio: {$productoActual['precio']}, Estado: {$productoActual['estado']}, Categoría: {$productoActual['categoria_id']}");
                    $this->escribirLog("📊 DATOS NUEVOS - Nombre: '$nombre', Descripción: '$descripcion', Precio: $precioLimpio, Categoría: $categoriaId");
                    
                    $hayCambios = false;
                    $necesitaReactivacion = false;
                    $necesitaCambioCategoria = false;
                    
                    // Verificar si el producto está inactivo y necesita reactivación
                    if ($productoActual['estado'] === ESTADO_INACTIVO) {
                        error_log("ImportController: 🔄 Producto inactivo encontrado, será reactivado");
                        $this->escribirLog("🔄 Producto inactivo encontrado, será reactivado");
                        $necesitaReactivacion = true;
                        $hayCambios = true;
                    }
                    
                    // Verificar si necesita cambio de categoría
                    if ($productoActual['categoria_id'] != $categoriaId) {
                        error_log("ImportController: 📁 Categoría cambiará de {$productoActual['categoria_id']} a $categoriaId");
                        $this->escribirLog("📁 Categoría cambiará de {$productoActual['categoria_id']} a $categoriaId");
                        $necesitaCambioCategoria = true;
                        $hayCambios = true;
                    }
                    
                    if ($productoActual['nombre'] !== $nombre) {
                        error_log("ImportController: ✅ Nombre cambiará de '{$productoActual['nombre']}' a '$nombre'");
                        $this->escribirLog("✅ Nombre cambiará de '{$productoActual['nombre']}' a '$nombre'");
                        $hayCambios = true;
                    }
                    if ($productoActual['descripcion'] !== $descripcion) {
                        error_log("ImportController: ✅ Descripción cambiará de '{$productoActual['descripcion']}' a '$descripcion'");
                        $this->escribirLog("✅ Descripción cambiará de '{$productoActual['descripcion']}' a '$descripcion'");
                        $hayCambios = true;
                    }
                    if ($productoActual['precio'] != $precioLimpio) {
                        error_log("ImportController: ✅ Precio cambiará de {$productoActual['precio']} a $precioLimpio");
                        $this->escribirLog("✅ Precio cambiará de {$productoActual['precio']} a $precioLimpio");
                        $hayCambios = true;
                    }
                    
                    if (!$hayCambios) {
                        error_log("ImportController: ⚠️ No hay cambios para el producto con código '$codigo' - Datos idénticos");
                        $this->escribirLog("⚠️ No hay cambios para el producto con código '$codigo' - Datos idénticos");
                        $operacionExitosa = true; // Consideramos exitoso aunque no haya cambios
                    } else {
                        error_log("ImportController: Actualizando producto existente con código: '$codigo' (ID: {$productoExistente['id']})");
                        $this->escribirLog("🔄 Actualizando producto existente con código: '$codigo' (ID: {$productoExistente['id']})");
                        
                        $this->actualizarProducto($productoExistente['id'], $nombre, $descripcion, $precioLimpio, $categoriaId);
                        $productosActualizados++;
                        
                        if ($necesitaReactivacion) {
                            $productosReactivados++;
                            error_log("ImportController: Producto reactivado exitosamente. Total reactivados: $productosReactivados");
                            $this->escribirLog("✅ Producto reactivado exitosamente. Total reactivados: $productosReactivados");
                        }
                        
                        error_log("ImportController: Producto actualizado exitosamente. Total actualizados: $productosActualizados");
                        $this->escribirLog("✅ Producto actualizado exitosamente. Total actualizados: $productosActualizados");
                        $operacionExitosa = true;
                    }
                } else {
                    error_log("ImportController: Saltando producto duplicado con código: '$codigo' (acción: '$duplicadosAccion')");
                    $this->escribirLog("⏭️ Saltando producto duplicado con código: '$codigo' (acción: '$duplicadosAccion')");
                    $operacionExitosa = true; // Consideramos exitoso aunque se salte
                }
            } else {
                error_log("ImportController: Creando nuevo producto con código: '$codigo'");
                $this->escribirLog("🆕 Creando nuevo producto con código: '$codigo'");
                
                try {
                    $this->crearProducto($codigo, $nombre, $descripcion, $precioLimpio, $categoriaId);
                    $productosImportados++;
                    error_log("ImportController: Producto creado exitosamente. Total importados: $productosImportados");
                    $this->escribirLog("✅ Producto creado exitosamente. Total importados: $productosImportados");
                    $operacionExitosa = true;
                } catch (Exception $e) {
                    error_log("ImportController: Error al crear producto '$codigo': " . $e->getMessage());
                    $this->escribirLog("❌ Error al crear producto '$codigo': " . $e->getMessage());
                    $operacionExitosa = false;
                    throw $e; // Re-lanzar la excepción para que se maneje en el nivel superior
                }
            }

            // Agregar código a la lista de códigos en Excel SOLO si la operación fue exitosa
            if ($operacionExitosa) {
                $codigosEnExcel[] = $codigo;
                $this->escribirLog("✅ Código '$codigo' agregado a la lista de códigos en Excel");
                error_log("ImportController: ✅ Código '$codigo' agregado a la lista de códigos en Excel");
            } else {
                $this->escribirLog("❌ Código '$codigo' NO agregado a la lista de códigos en Excel - operación falló");
                error_log("ImportController: ❌ Código '$codigo' NO agregado a la lista de códigos en Excel - operación falló");
            }

        } catch (Exception $e) {
            $errorMsg = "Fila " . ($index + 1) . " - Columna " . $columna . ": " . $e->getMessage();
            $errores[] = $errorMsg;
            error_log("ImportController: Error procesando producto: " . $errorMsg);
            $this->escribirLog("❌ Error procesando código '$codigo': " . $e->getMessage());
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

    /**
     * Obtiene todos los productos activos de una categoría específica Y todas sus subcategorías
     */
    private function obtenerProductosActivosPorCategoria($categoriaId) {
        // Primero obtener todas las subcategorías de la categoría padre
        $todasLasCategorias = $this->obtenerCategoriaYSubcategorias($categoriaId);
        
        $this->escribirLog("Categorías a buscar (padre + hijas): " . implode(', ', $todasLasCategorias));
        
        if (empty($todasLasCategorias)) {
            $this->escribirLog("No se encontraron categorías para buscar");
            return [];
        }
        
        // Crear placeholders para la consulta IN
        $placeholders = str_repeat('?,', count($todasLasCategorias) - 1) . '?';
        
        $query = "SELECT " . PRODUCTO_ID . ", codigo, " . PRODUCTO_NOMBRE . ", " . PRODUCTO_CATEGORIA_ID . " FROM " . TABLE_PRODUCTOS . " 
                  WHERE " . PRODUCTO_CATEGORIA_ID . " IN ($placeholders) AND " . PRODUCTO_ESTADO . " = ?";
        
        $this->escribirLog("Ejecutando query para obtener productos activos:");
        $this->escribirLog("Query: " . $query);
        $this->escribirLog("Parámetros: categorías=" . implode(', ', $todasLasCategorias) . ", estado=" . ESTADO_ACTIVO);
        
        // Preparar parámetros: categorías + estado
        $parametros = array_merge($todasLasCategorias, [ESTADO_ACTIVO]);
        
        $stmt = $this->db->prepare($query);
        $stmt->execute($parametros);
        $result = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        $this->escribirLog("Productos activos encontrados en categorías " . implode(', ', $todasLasCategorias) . ": " . count($result));
        return $result;
    }

    /**
     * Obtiene una categoría y todas sus subcategorías recursivamente
     */
    private function obtenerCategoriaYSubcategorias($categoriaId) {
        $categorias = [$categoriaId]; // Incluir la categoría padre
        
        // Buscar subcategorías directas
        $query = "SELECT " . CATEGORIA_ID . " FROM " . TABLE_CATEGORIAS . " WHERE " . CATEGORIA_PARENT_ID . " = ?";
        $stmt = $this->db->prepare($query);
        $stmt->execute([$categoriaId]);
        $subcategorias = $stmt->fetchAll(PDO::FETCH_COLUMN);
        
        $this->escribirLog("Subcategorías directas de $categoriaId: " . implode(', ', $subcategorias));
        
        // Agregar subcategorías directas
        $categorias = array_merge($categorias, $subcategorias);
        
        // Buscar subcategorías de las subcategorías (recursivo)
        foreach ($subcategorias as $subcategoriaId) {
            $subcategoriasHijas = $this->obtenerCategoriaYSubcategorias($subcategoriaId);
            $categorias = array_merge($categorias, $subcategoriasHijas);
        }
        
        // Eliminar duplicados
        $categorias = array_unique($categorias);
        
        $this->escribirLog("Todas las categorías (padre + hijas + nietas): " . implode(', ', $categorias));
        
        return $categorias;
    }

    /**
     * Busca un producto por código en TODA la base de datos (no solo en una categoría)
     */
    private function buscarProductoPorCodigoEnTodaLaBase($codigo) {
        $query = "SELECT " . PRODUCTO_ID . ", codigo, " . PRODUCTO_NOMBRE . ", " . PRODUCTO_CATEGORIA_ID . ", " . PRODUCTO_ESTADO . " FROM " . TABLE_PRODUCTOS . " 
                  WHERE codigo = ?";
        
        $stmt = $this->db->prepare($query);
        $stmt->execute([$codigo]);
        $result = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($result) {
            $this->escribirLog("Producto encontrado en toda la base - ID: {$result['id']}, Código: '{$result['codigo']}', Categoría: {$result['categoria_id']}, Estado: {$result['estado']}");
        } else {
            $this->escribirLog("Producto con código '$codigo' NO encontrado en toda la base de datos");
        }
        
        return $result;
    }

    /**
     * Desactiva productos que no estuvieron en el Excel
     */
    private function desactivarProductosFaltantes($productosExistentes, $codigosEnExcel) {
        $productosDesactivados = 0;
        
        $this->escribirLog("Iniciando proceso de desactivación...");
        $this->escribirLog("Productos a verificar: " . count($productosExistentes));
        $this->escribirLog("Códigos en Excel: " . implode(', ', $codigosEnExcel));
        
        foreach ($productosExistentes as $producto) {
            $codigo = $producto['codigo'];
            $this->escribirLog("Verificando producto - ID: {$producto['id']}, Código: '$codigo', Nombre: '{$producto['nombre']}'");
            
            // Si el código no está en el Excel, desactivar el producto
            if (!in_array($codigo, $codigosEnExcel)) {
                $this->escribirLog("❌ Código '$codigo' NO está en Excel, desactivando producto...");
                
                $query = "UPDATE " . TABLE_PRODUCTOS . " 
                         SET " . PRODUCTO_ESTADO . " = ?, " . PRODUCTO_UPDATED_AT . " = NOW() 
                         WHERE " . PRODUCTO_ID . " = ?";
                $stmt = $this->db->prepare($query);
                $result = $stmt->execute([ESTADO_INACTIVO, $producto['id']]);
                
                if ($result) {
                    $productosDesactivados++;
                    $this->escribirLog("✅ Producto desactivado exitosamente - ID: {$producto['id']}, Código: '$codigo', Nombre: '{$producto['nombre']}'");
                } else {
                    $this->escribirLog("❌ Error al desactivar producto - ID: {$producto['id']}, Código: '$codigo'");
                }
            } else {
                $this->escribirLog("✅ Código '$codigo' SÍ está en Excel, manteniendo activo");
            }
        }
        
        error_log("ImportController: Proceso de desactivación completado. Total desactivados: $productosDesactivados");
        return $productosDesactivados;
    }
}
?>

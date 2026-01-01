<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/constants.php';
require_once __DIR__ . '/../utils/Response.php';

class ImportProductosSinSubrubrosController {
    private $db;

    public function __construct() {
        $database = new Database();
        $this->db = $database->getConnection();
    }

    /**
     * Importa productos desde un Excel con estructura simplificada (solo familias y rubros)
     * Formato: Columna A (código/categoría), Columna B (descripción), Columna F (precio)
     * Estructura: "familia [nombre]" (Familia), "rubro [nombre]" (Rubro), productos van directamente a rubros
     */
    public function importarProductosSinSubrubros($archivo, $duplicadosAccion = 'actualizar') {
        try {
            error_log("ImportSinSubrubros: Iniciando importación con estructura simplificada");
            error_log("ImportSinSubrubros: Archivo: " . $archivo);

            if (!file_exists($archivo)) {
                throw new Exception('El archivo no existe');
            }

            $extension = strtolower(pathinfo($archivo, PATHINFO_EXTENSION));
            if (!in_array($extension, ['xlsx', 'xls'])) {
                throw new Exception('Solo se soportan archivos Excel (.xlsx, .xls)');
            }

            // Verificar que la base de datos esté conectada
            if (!$this->db) {
                throw new Exception('Error de conexión a la base de datos');
            }

            $datos = $this->leerExcelSinSubrubros($archivo);
            
            $productosImportados = 0;
            $productosActualizados = 0;
            $errores = [];
            $familiasCreadas = [];
            $rubrosCreados = [];

            error_log("ImportSinSubrubros: Total de productos detectados: " . count($datos['productos']));

            foreach ($datos['productos'] as $producto) {
                try {
                    $resultado = $this->procesarProductoSinSubrubros(
                        $producto,
                        $duplicadosAccion,
                        $familiasCreadas,
                        $rubrosCreados
                    );
                    
                    if ($resultado['tipo'] === 'importado') {
                        $productosImportados++;
                    } elseif ($resultado['tipo'] === 'actualizado') {
                        $productosActualizados++;
                    }
                } catch (Exception $e) {
                    $errores[] = "Producto {$producto['codigo']}: " . $e->getMessage();
                    error_log("ImportSinSubrubros: Error procesando producto {$producto['codigo']}: " . $e->getMessage());
                }
            }

            $resultado = [
                'importados' => $productosImportados,
                'actualizados' => $productosActualizados,
                'errores' => $errores,
                'familias_creadas' => count($familiasCreadas),
                'rubros_creados' => count($rubrosCreados),
                'total_procesados' => count($datos['productos'])
            ];

            error_log("ImportSinSubrubros: Resultado final - " . json_encode($resultado));
            
            // Asegurar que se envíen los headers correctos
            header('Content-Type: application/json; charset=UTF-8');
            http_response_code(200);
            echo json_encode([
                'success' => true,
                'message' => 'Importación con estructura simplificada completada',
                'data' => $resultado
            ]);
            exit;

        } catch (Exception $e) {
            error_log("ImportSinSubrubros: Error en importación: " . $e->getMessage());
            header('Content-Type: application/json; charset=UTF-8');
            http_response_code(500);
            echo json_encode([
                'success' => false,
                'message' => 'Error en la importación: ' . $e->getMessage()
            ]);
            exit;
        } catch (Error $e) {
            error_log("ImportSinSubrubros: Error fatal en importación: " . $e->getMessage());
            header('Content-Type: application/json; charset=UTF-8');
            http_response_code(500);
            echo json_encode([
                'success' => false,
                'message' => 'Error interno del servidor: ' . $e->getMessage()
            ]);
            exit;
        }
    }

    /**
     * Lee el Excel y detecta solo familias y rubros, ignorando subrubros
     */
    private function leerExcelSinSubrubros($archivo) {
        try {
            require_once __DIR__ . '/../vendor/autoload.php';
            
            // Verificar si la extensión ZIP está disponible
            if (!extension_loaded('zip')) {
                throw new Exception('La extensión ZIP de PHP no está habilitada. Es necesaria para leer archivos Excel (.xlsx). Por favor, habilita la extensión ZIP en php.ini');
            }
            
            // Verificar si la clase ZipArchive está disponible
            if (!class_exists('ZipArchive')) {
                throw new Exception('La clase ZipArchive no está disponible. La extensión ZIP de PHP no está funcionando correctamente');
            }
            
            if (!class_exists('\PhpOffice\PhpSpreadsheet\IOFactory')) {
                throw new Exception('La librería PhpSpreadsheet no está disponible');
            }
            
            $spreadsheet = \PhpOffice\PhpSpreadsheet\IOFactory::load($archivo);
            $worksheet = $spreadsheet->getActiveSheet();
            
            $familiaActual = '';
            $rubroActual = '';
            $productos = [];
            $familias = [];
            $rubros = [];
            
            $highestRow = $worksheet->getHighestRow();
            error_log("ImportSinSubrubros: Procesando $highestRow filas del Excel");
            
            for ($row = 1; $row <= $highestRow; $row++) {
                $columnaA = trim($worksheet->getCell('A' . $row)->getValue() ?? '');
                $columnaB = trim($worksheet->getCell('B' . $row)->getValue() ?? '');
                $columnaF = trim($worksheet->getCell('F' . $row)->getValue() ?? '');
                
                // Detectar Familia (contiene la palabra "familia" al inicio)
                if ($this->esFamilia($columnaA) && !$columnaB && !is_numeric($columnaA)) {
                    $familiaActual = $this->extraerNombreFamilia($columnaA);
                    if (!in_array($familiaActual, $familias)) {
                        $familias[] = $familiaActual;
                    }
                    error_log("ImportSinSubrubros: Familia detectada: $familiaActual");
                }
                // Detectar Rubro (contiene la palabra "rubro" al inicio)
                elseif ($this->esRubro($columnaA) && !$columnaB && !is_numeric($columnaA)) {
                    $rubroActual = $this->extraerNombreRubro($columnaA);
                    if (!in_array($rubroActual, $rubros)) {
                        $rubros[] = $rubroActual;
                    }
                    error_log("ImportSinSubrubros: Rubro detectado: $rubroActual");
                }
                // Detectar producto (código numérico en A, descripción en B, precio en F)
                // IGNORAR subrubros - solo procesar productos
                elseif (is_numeric($columnaA) && $columnaB && $columnaF) {
                    $precio = $columnaF;
                    if (is_numeric(str_replace(['$', ',', '.'], '', $precio))) {
                        $productos[] = [
                            'codigo' => $columnaA,
                            'descripcion' => $columnaB,
                            'precio' => $precio,
                            'familia' => $familiaActual,
                            'rubro' => $rubroActual
                        ];
                    }
                }
            }
            
            error_log("ImportSinSubrubros: Lectura completada - " . count($productos) . " productos encontrados");
            
            return [
                'productos' => $productos,
                'familias' => $familias,
                'rubros' => $rubros
            ];
        } catch (Exception $e) {
            error_log("ImportSinSubrubros: Error leyendo Excel: " . $e->getMessage());
            throw new Exception('Error al leer el archivo Excel: ' . $e->getMessage());
        } catch (Error $e) {
            error_log("ImportSinSubrubros: Error fatal leyendo Excel: " . $e->getMessage());
            throw new Exception('Error interno al leer el archivo Excel: ' . $e->getMessage());
        }
    }

    /**
     * Verifica si es una Familia (contiene la palabra "familia" al inicio)
     */
    private function esFamilia($texto) {
        $texto = trim(strtolower($texto));
        return stripos($texto, 'familia') === 0;
    }

    /**
     * Verifica si es un Rubro (contiene la palabra "rubro" al inicio)
     */
    private function esRubro($texto) {
        $texto = trim(strtolower($texto));
        return stripos($texto, 'rubro') === 0;
    }

    /**
     * Extrae el nombre de la familia eliminando la palabra "familia"
     */
    private function extraerNombreFamilia($texto) {
        $texto = trim($texto);
        // Eliminar la palabra "familia" del inicio (case insensitive)
        $nombre = preg_replace('/^familia\s+/i', '', $texto);
        return trim($nombre);
    }

    /**
     * Extrae el nombre del rubro eliminando la palabra "rubro"
     */
    private function extraerNombreRubro($texto) {
        $texto = trim($texto);
        // Eliminar la palabra "rubro" del inicio (case insensitive)
        $nombre = preg_replace('/^rubro\s+/i', '', $texto);
        return trim($nombre);
    }

    /**
     * Procesa un producto individual con estructura simplificada (solo familia y rubro)
     */
    private function procesarProductoSinSubrubros($producto, $duplicadosAccion, &$familiasCreadas, &$rubrosCreados) {
        // 1. Crear o obtener la Familia (categoría nivel 1)
        $familiaId = null;
        if (!empty($producto['familia'])) {
            $familiaId = $this->crearObtenerFamilia($producto['familia'], $familiasCreadas);
        } else {
            // Si no hay familia definida, crear una familia genérica
            $familiaId = $this->crearObtenerFamilia('GENERAL', $familiasCreadas);
        }
        
        // 2. Crear o obtener el Rubro (categoría nivel 2)
        $rubroId = null;
        if (!empty($producto['rubro'])) {
            $rubroId = $this->crearObtenerRubro($producto['rubro'], $familiaId, $rubrosCreados);
        } else {
            // Si no hay rubro definido, crear un rubro genérico
            $rubroId = $this->crearObtenerRubro('GENERAL', $familiaId, $rubrosCreados);
        }
        
        // 3. Procesar el producto (asignar directamente al rubro)
        $categoriaFinalId = $rubroId;
        
        return $this->insertarOActualizarProducto($producto, $categoriaFinalId, $duplicadosAccion);
    }

    /**
     * Crea o obtiene una Familia (categoría nivel 1)
     */
    private function crearObtenerFamilia($nombreFamilia, &$familiasCreadas) {
        if (isset($familiasCreadas[$nombreFamilia])) {
            return $familiasCreadas[$nombreFamilia];
        }
        
        // Buscar si ya existe
        $stmt = $this->db->prepare("SELECT id FROM categorias WHERE nombre = ? AND parent_id IS NULL");
        $stmt->execute([$nombreFamilia]);
        $familia = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($familia) {
            $familiasCreadas[$nombreFamilia] = $familia['id'];
            return $familia['id'];
        }
        
        // Crear nueva familia
        $stmt = $this->db->prepare("INSERT INTO categorias (nombre, descripcion) VALUES (?, ?)");
        $stmt->execute([$nombreFamilia, "Familia: $nombreFamilia"]);
        
        $familiaId = $this->db->lastInsertId();
        $familiasCreadas[$nombreFamilia] = $familiaId;
        
        error_log("ImportSinSubrubros: Creada nueva familia: $nombreFamilia (ID: $familiaId)");
        return $familiaId;
    }

    /**
     * Crea o obtiene un Rubro (categoría nivel 2)
     */
    private function crearObtenerRubro($nombreRubro, $familiaId, &$rubrosCreados) {
        $key = $familiaId . '_' . $nombreRubro;
        
        if (isset($rubrosCreados[$key])) {
            return $rubrosCreados[$key];
        }
        
        // Buscar si ya existe
        $stmt = $this->db->prepare("SELECT id FROM categorias WHERE nombre = ? AND parent_id = ?");
        $stmt->execute([$nombreRubro, $familiaId]);
        $rubro = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($rubro) {
            $rubrosCreados[$key] = $rubro['id'];
            return $rubro['id'];
        }
        
        // Crear nuevo rubro
        $stmt = $this->db->prepare("INSERT INTO categorias (nombre, descripcion, parent_id) VALUES (?, ?, ?)");
        $stmt->execute([$nombreRubro, "Rubro: $nombreRubro", $familiaId]);
        
        $rubroId = $this->db->lastInsertId();
        $rubrosCreados[$key] = $rubroId;
        
        error_log("ImportSinSubrubros: Creado nuevo rubro: $nombreRubro (ID: $rubroId)");
        return $rubroId;
    }

    /**
     * Inserta o actualiza un producto
     */
    private function insertarOActualizarProducto($producto, $categoriaId, $duplicadosAccion) {
        // Verificar si el producto ya existe
        $stmt = $this->db->prepare("SELECT id FROM productos WHERE codigo = ?");
        $stmt->execute([$producto['codigo']]);
        $productoExistente = $stmt->fetch(PDO::FETCH_ASSOC);
        
        // Mantener el precio exactamente como está en el Excel, solo eliminar el símbolo $
        $precio = str_replace(['$'], '', $producto['precio']);
        
        if ($productoExistente) {
            // Producto existe, actualizar
            if ($duplicadosAccion === 'actualizar') {
                $stmt = $this->db->prepare("
                    UPDATE productos 
                    SET nombre = ?, descripcion = ?, precio = ?, categoria_id = ?
                    WHERE codigo = ?
                ");
                $stmt->execute([
                    $producto['descripcion'], // nombre igual a descripción
                    $producto['descripcion'],
                    $precio,
                    $categoriaId,
                    $producto['codigo']
                ]);
                
                error_log("ImportSinSubrubros: Producto actualizado: {$producto['codigo']}");
                return ['tipo' => 'actualizado', 'id' => $productoExistente['id']];
            } else {
                error_log("ImportSinSubrubros: Producto duplicado omitido: {$producto['codigo']}");
                return ['tipo' => 'omitido', 'id' => $productoExistente['id']];
            }
        } else {
            // Producto nuevo, insertar con todas las columnas necesarias
            $stmt = $this->db->prepare("
                INSERT INTO productos (codigo, nombre, descripcion, precio, categoria_id)
                VALUES (?, ?, ?, ?, ?)
            ");
            $stmt->execute([
                $producto['codigo'],
                $producto['descripcion'], // nombre igual a descripción
                $producto['descripcion'],
                $precio,
                $categoriaId
            ]);
            
            $productoId = $this->db->lastInsertId();
            error_log("ImportSinSubrubros: Producto importado: {$producto['codigo']} (ID: $productoId)");
            return ['tipo' => 'importado', 'id' => $productoId];
        }
    }
}
?>

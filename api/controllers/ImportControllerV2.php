<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/constants.php';
require_once __DIR__ . '/../utils/Response.php';

class ImportProductosConEstructuraController {
    private $db;

    public function __construct() {
        $database = new Database();
        $this->db = $database->getConnection();
    }

    /**
     * Importa productos desde un Excel con estructura jerárquica de categorías
     * Formato: Columna A (código/categoría), Columna B (descripción), Columna F (precio)
     * Colores: Rojo (Familia), Azul (Rubro), Negrita (Subrubro)
     */
    public function importarProductosConRubros($archivo, $duplicadosAccion = 'actualizar') {
        try {
            error_log("ImportControllerV2: Iniciando importación con estructura jerárquica");
            error_log("ImportControllerV2: Archivo: " . $archivo);

            if (!file_exists($archivo)) {
                throw new Exception('El archivo no existe');
            }

            $extension = strtolower(pathinfo($archivo, PATHINFO_EXTENSION));
            if (!in_array($extension, ['xlsx', 'xls'])) {
                throw new Exception('Solo se soportan archivos Excel (.xlsx, .xls)');
            }

            $datos = $this->leerExcelConEstructuraJerarquica($archivo);
            
            $productosImportados = 0;
            $productosActualizados = 0;
            $errores = [];
            $familiasCreadas = [];
            $rubrosCreados = [];
            $subrubrosCreados = [];

            error_log("ImportControllerV2: Total de productos detectados: " . count($datos['productos']));

            foreach ($datos['productos'] as $producto) {
                try {
                    $resultado = $this->procesarProductoConEstructuraJerarquica(
                        $producto,
                        $duplicadosAccion,
                        $familiasCreadas,
                        $rubrosCreados,
                        $subrubrosCreados
                    );
                    
                    if ($resultado['tipo'] === 'importado') {
                        $productosImportados++;
                    } elseif ($resultado['tipo'] === 'actualizado') {
                        $productosActualizados++;
                    }
                } catch (Exception $e) {
                    $errores[] = "Producto {$producto['codigo']}: " . $e->getMessage();
                }
            }

            $resultado = [
                'importados' => $productosImportados,
                'actualizados' => $productosActualizados,
                'errores' => $errores,
                'familias_creadas' => count($familiasCreadas),
                'rubros_creados' => count($rubrosCreados),
                'subrubros_creados' => count($subrubrosCreados),
                'total_procesados' => count($datos['productos'])
            ];

            error_log("ImportControllerV2: Resultado final - " . json_encode($resultado));
            Response::success($resultado, 'Importación con estructura jerárquica completada');

        } catch (Exception $e) {
            error_log("ImportControllerV2: Error en importación: " . $e->getMessage());
            Response::serverError('Error en la importación: ' . $e->getMessage());
        }
    }

    /**
     * Lee el Excel y detecta automáticamente la estructura jerárquica por colores y formato
     */
    private function leerExcelConEstructuraJerarquica($archivo) {
        require_once __DIR__ . '/../vendor/autoload.php';
        
        $spreadsheet = \PhpOffice\PhpSpreadsheet\IOFactory::load($archivo);
        $worksheet = $spreadsheet->getActiveSheet();
        
        $familiaActual = '';
        $rubroActual = '';
        $subrubroActual = '';
        $productos = [];
        $familias = [];
        $rubros = [];
        $subrubros = [];
        
        for ($row = 1; $row <= $worksheet->getHighestRow(); $row++) {
            $columnaA = $worksheet->getCell('A' . $row)->getValue();
            $columnaB = $worksheet->getCell('B' . $row)->getValue();
            $columnaF = $worksheet->getCell('F' . $row)->getValue();
            
            // Obtener el estilo de la celda A
            $estiloCeldaA = $worksheet->getStyle('A' . $row);
            $colorFondo = $estiloCeldaA->getFill()->getStartColor()->getRGB();
            $esNegrita = $estiloCeldaA->getFont()->getBold();
            
            // Detectar Familia (célula roja O con prefijo [FAMILIA])
            if (($this->esColorRojo($colorFondo) || $this->esFamilia($columnaA)) && $columnaA && !$columnaB && !is_numeric($columnaA)) {
                $familiaActual = $this->limpiarPrefijo($columnaA, '[FAMILIA]');
                if (!in_array($familiaActual, $familias)) {
                    $familias[] = $familiaActual;
                }
                error_log("ImportControllerV2: Familia detectada: $familiaActual (Rojo/Prefijo)");
            }
            // Detectar Rubro (célula azul O con prefijo [RUBRO])
            elseif (($this->esColorAzul($colorFondo) || $this->esRubro($columnaA)) && $columnaA && !$columnaB && !is_numeric($columnaA)) {
                $rubroActual = $this->limpiarPrefijo($columnaA, '[RUBRO]');
                if (!in_array($rubroActual, $rubros)) {
                    $rubros[] = $rubroActual;
                }
                error_log("ImportControllerV2: Rubro detectado: $rubroActual (Azul/Prefijo)");
            }
            // Detectar Subrubro (texto en negrita O sin prefijos específicos)
            elseif (($esNegrita || $this->esSubrubro($columnaA)) && $columnaA && !$columnaB && !is_numeric($columnaA)) {
                $subrubroActual = trim($columnaA);
                if (!in_array($subrubroActual, $subrubros)) {
                    $subrubros[] = $subrubroActual;
                }
                error_log("ImportControllerV2: Subrubro detectado: $subrubroActual (Negrita/Sin prefijo)");
            }
            // Detectar producto (código numérico en A, descripción en B, precio en F)
            elseif (is_numeric($columnaA) && $columnaB && $columnaF) {
                $precio = trim($columnaF);
                if (is_numeric(str_replace(['$', ',', '.'], '', $precio))) {
                    $productos[] = [
                        'codigo' => trim($columnaA),
                        'descripcion' => trim($columnaB),
                        'precio' => $precio,
                        'familia' => $familiaActual,
                        'rubro' => $rubroActual,
                        'subrubro' => $subrubroActual
                    ];
                }
            }
        }
        
        return [
            'productos' => $productos,
            'familias' => $familias,
            'rubros' => $rubros,
            'subrubros' => $subrubros
        ];
    }

    /**
     * Verifica si un color es rojo (para detectar Familias)
     */
    private function esColorRojo($colorRGB) {
        // Rojo: R alto, G y B bajos
        $r = hexdec(substr($colorRGB, 0, 2));
        $g = hexdec(substr($colorRGB, 2, 2));
        $b = hexdec(substr($colorRGB, 4, 2));
        
        return $r > 200 && $g < 100 && $b < 100;
    }

    /**
     * Verifica si un color es azul (para detectar Rubros)
     */
    private function esColorAzul($colorRGB) {
        // Azul: B alto, R y G bajos
        $r = hexdec(substr($colorRGB, 0, 2));
        $g = hexdec(substr($colorRGB, 2, 2));
        $b = hexdec(substr($colorRGB, 4, 2));
        
        return $b > 200 && $r < 100 && $g < 100;
    }

    /**
     * Verifica si es una Familia (con prefijo [FAMILIA])
     */
    private function esFamilia($texto) {
        $texto = trim($texto);
        return stripos($texto, '[FAMILIA]') === 0;
    }

    /**
     * Verifica si es un Rubro (con prefijo [RUBRO])
     */
    private function esRubro($texto) {
        $texto = trim($texto);
        return stripos($texto, '[RUBRO]') === 0;
    }

    /**
     * Verifica si es un Subrubro (sin prefijos específicos)
     */
    private function esSubrubro($texto) {
        $texto = trim($texto);
        // Es subrubro si no tiene prefijos de familia o rubro
        return !$this->esFamilia($texto) && !$this->esRubro($texto);
    }

    /**
     * Limpia el prefijo del texto
     */
    private function limpiarPrefijo($texto, $prefijo) {
        $texto = trim($texto);
        return trim(str_ireplace($prefijo, '', $texto));
    }

    /**
     * Procesa un producto individual con su estructura jerárquica completa
     */
    private function procesarProductoConEstructuraJerarquica($producto, $duplicadosAccion, &$familiasCreadas, &$rubrosCreados, &$subrubrosCreados) {
        // 1. Crear o obtener la Familia (categoría nivel 1)
        $familiaId = $this->crearObtenerFamilia($producto['familia'], $familiasCreadas);
        
        // 2. Crear o obtener el Rubro (categoría nivel 2)
        $rubroId = null;
        if (!empty($producto['rubro'])) {
            $rubroId = $this->crearObtenerRubro($producto['rubro'], $familiaId, $rubrosCreados);
        }
        
        // 3. Crear o obtener el Subrubro (categoría nivel 3)
        $subrubroId = null;
        if (!empty($producto['subrubro'])) {
            $categoriaPadreId = $rubroId ?: $familiaId;
            $subrubroId = $this->crearObtenerSubrubro($producto['subrubro'], $categoriaPadreId, $subrubrosCreados);
        }
        
        // 4. Procesar el producto (asignar a la categoría más específica disponible)
        $categoriaFinalId = $subrubroId ?: ($rubroId ?: $familiaId);
        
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
        
        error_log("ImportControllerV2: Creada nueva familia: $nombreFamilia (ID: $familiaId)");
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
        
        error_log("ImportControllerV2: Creado nuevo rubro: $nombreRubro (ID: $rubroId)");
        return $rubroId;
    }

    /**
     * Crea o obtiene un Subrubro (categoría nivel 3)
     */
    private function crearObtenerSubrubro($nombreSubrubro, $categoriaPadreId, &$subrubrosCreados) {
        $key = $categoriaPadreId . '_' . $nombreSubrubro;
        
        if (isset($subrubrosCreados[$key])) {
            return $subrubrosCreados[$key];
        }
        
        // Buscar si ya existe
        $stmt = $this->db->prepare("SELECT id FROM categorias WHERE nombre = ? AND parent_id = ?");
        $stmt->execute([$nombreSubrubro, $categoriaPadreId]);
        $subrubro = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($subrubro) {
            $subrubrosCreados[$key] = $subrubro['id'];
            return $subrubro['id'];
        }
        
        // Crear nuevo subrubro
        $stmt = $this->db->prepare("INSERT INTO categorias (nombre, descripcion, parent_id) VALUES (?, ?, ?)");
        $stmt->execute([$nombreSubrubro, "Subrubro: $nombreSubrubro", $categoriaPadreId]);
        
        $subrubroId = $this->db->lastInsertId();
        $subrubrosCreados[$key] = $subrubroId;
        
        error_log("ImportControllerV2: Creado nuevo subrubro: $nombreSubrubro (ID: $subrubroId)");
        return $subrubroId;
    }

    /**
     * Inserta o actualiza un producto
     */
    private function insertarOActualizarProducto($producto, $categoriaId, $duplicadosAccion) {
        // Verificar si el producto ya existe
        $stmt = $this->db->prepare("SELECT id FROM productos WHERE codigo = ?");
        $stmt->execute([$producto['codigo']]);
        $productoExistente = $stmt->fetch(PDO::FETCH_ASSOC);
        
        $precio = str_replace(['$', ',', '.'], '', $producto['precio']);
        
        if ($productoExistente) {
            // Producto existe, actualizar
            if ($duplicadosAccion === 'actualizar') {
                $stmt = $this->db->prepare("
                    UPDATE productos 
                    SET descripcion = ?, precio = ?
                    WHERE codigo = ?
                ");
                $stmt->execute([
                    $producto['descripcion'],
                    $precio,
                    $producto['codigo']
                ]);
                
                error_log("ImportControllerV2: Producto actualizado: {$producto['codigo']}");
                return ['tipo' => 'actualizado', 'id' => $productoExistente['id']];
            } else {
                error_log("ImportControllerV2: Producto duplicado omitido: {$producto['codigo']}");
                return ['tipo' => 'omitido', 'id' => $productoExistente['id']];
            }
        } else {
            // Producto nuevo, insertar (solo las 3 columnas existentes)
            $stmt = $this->db->prepare("
                INSERT INTO productos (codigo, descripcion, precio)
                VALUES (?, ?, ?)
            ");
            $stmt->execute([
                $producto['codigo'],
                $producto['descripcion'],
                $precio
            ]);
            
            $productoId = $this->db->lastInsertId();
            error_log("ImportControllerV2: Producto importado: {$producto['codigo']} (ID: $productoId)");
            return ['tipo' => 'importado', 'id' => $productoId];
        }
    }
}
?>

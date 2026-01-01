<?php
// Archivo base para el endpoint de creación de productos

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../models/Producto.php';
require_once __DIR__ . '/../../utils/Response.php';
require_once __DIR__ . '/../../utils/Auth.php';

header('Content-Type: application/json');

try {
    // Requiere admin
    require_admin();

    $database = new Database();
    $db = $database->getConnection();
    $producto = new Producto($db);

    // Obtener datos del POST
    $data = json_decode(file_get_contents("php://input"), true);

    // Validar datos requeridos
    $requiredFields = ['nombre', 'precio', 'categoria_id'];
    $missingFields = array_filter($requiredFields, fn($field) => !isset($data[$field]) || empty($data[$field]));

    if (!empty($missingFields)) {
        Response::error('Faltan campos requeridos: ' . implode(', ', $missingFields));
    }

    // Validar tipos de datos
    if (!is_numeric($data['precio']) || $data['precio'] < 0) {
        Response::error('El precio debe ser un número positivo');
    }

    if (!is_numeric($data['categoria_id']) || $data['categoria_id'] < 1) {
        Response::error('La categoría no es válida');
    }

    // Preparar datos del producto
    $producto->nombre = trim($data['nombre']);
    $producto->descripcion = trim($data['descripcion'] ?? '');
    $producto->precio = intval($data['precio']);
    $producto->precio_oferta = isset($data['precio_oferta']) && !empty($data['precio_oferta']) ? intval($data['precio_oferta']) : null;
    $producto->precio_transferencia = isset($data['precio_transferencia']) && !empty($data['precio_transferencia']) ? intval($data['precio_transferencia']) : null;
    $producto->categoria_id = intval($data['categoria_id']);
    $producto->estado = $data['estado'] ?? 'activo';
    $producto->destacado = isset($data['destacado']) ? (bool)$data['destacado'] : false;
    $producto->imagen = $data['imagen'] ?? null;

    // Crear el producto
    if ($producto->crear()) {
        $response = [
            'id' => $producto->id,
            'nombre' => $producto->nombre,
            'descripcion' => $producto->descripcion,
            'precio' => $producto->precio,
            'precio_oferta' => $producto->precio_oferta,
            'precio_transferencia' => $producto->precio_transferencia,
            'categoria_id' => $producto->categoria_id,
            'estado' => $producto->estado,
            'destacado' => $producto->destacado,
            'imagen' => $producto->imagen,
            'imagenes' => []
        ];

        // Si hay imágenes, guardarlas
        if (isset($data['imagenes']) && is_array($data['imagenes'])) {
            foreach ($data['imagenes'] as $index => $imagen) {
                if (isset($imagen['ruta']) && !empty($imagen['ruta'])) {
                    $orden = $imagen['orden'] ?? 0;
                    $nombre_archivo = $imagen['nombre_archivo'] ?? '';
                    
                    if ($producto->agregarImagen($imagen['ruta'], $nombre_archivo, $orden)) {
                        $response['imagenes'][] = [
                            'ruta' => $imagen['ruta'],
                            'nombre_archivo' => $nombre_archivo,
                            'orden' => $orden
                        ];
                    }
                }
            }
        }

        Response::success($response, 'Producto creado exitosamente');
    } else {
        Response::error('Error al crear el producto');
    }
} catch (Exception $e) {
    Response::serverError($e->getMessage());
}
?> 
<?php
require_once __DIR__ . '/../models/Talle.php';
require_once __DIR__ . '/../models/TipoTalle.php';
require_once __DIR__ . '/../models/ProductoTalle.php';

class TalleController {
    private $talle;
    private $tipoTalle;
    private $productoTalle;

    public function __construct() {
        $this->talle = new Talle();
        $this->tipoTalle = new TipoTalle();
        $this->productoTalle = new ProductoTalle();
    }

    public function listarTipos() {
        $tipos = $this->tipoTalle->listar();
        return json_encode(['success' => true, 'data' => $tipos]);
    }

    public function listarTalles() {
        $talles = $this->talle->listar();
        return json_encode(['success' => true, 'data' => $talles]);
    }

    public function obtenerTallesPorTipo($tipo_id) {
        $talles = $this->talle->obtenerPorTipo($tipo_id);
        return json_encode(['success' => true, 'data' => $talles]);
    }

    public function crearTipo($datos) {
        if (empty($datos['nombre'])) {
            return json_encode(['success' => false, 'message' => 'El nombre es requerido']);
        }

        $id = $this->tipoTalle->crear($datos);
        if ($id) {
            return json_encode(['success' => true, 'id' => $id]);
        }
        return json_encode(['success' => false, 'message' => 'Error al crear el tipo de talle']);
    }

    public function crearTalle($datos) {
        if (empty($datos['nombre']) || empty($datos['tipo_talle_id'])) {
            return json_encode(['success' => false, 'message' => 'El nombre y tipo de talle son requeridos']);
        }

        $id = $this->talle->crear($datos);
        if ($id) {
            return json_encode(['success' => true, 'id' => $id]);
        }
        return json_encode(['success' => false, 'message' => 'Error al crear el talle']);
    }

    public function actualizarTipo($id, $datos) {
        if (empty($datos['nombre'])) {
            return json_encode(['success' => false, 'message' => 'El nombre es requerido']);
        }

        if ($this->tipoTalle->actualizar($id, $datos)) {
            return json_encode(['success' => true]);
        }
        return json_encode(['success' => false, 'message' => 'Error al actualizar el tipo de talle']);
    }

    public function actualizarTalle($id, $datos) {
        if (empty($datos['nombre']) || empty($datos['tipo_talle_id'])) {
            return json_encode(['success' => false, 'message' => 'El nombre y tipo de talle son requeridos']);
        }

        if ($this->talle->actualizar($id, $datos)) {
            return json_encode(['success' => true]);
        }
        return json_encode(['success' => false, 'message' => 'Error al actualizar el talle']);
    }

    public function eliminarTipo($id) {
        if ($this->tipoTalle->eliminar($id)) {
            return json_encode(['success' => true]);
        }
        return json_encode(['success' => false, 'message' => 'Error al eliminar el tipo de talle']);
    }

    public function eliminarTalle($id) {
        if ($this->talle->eliminar($id)) {
            return json_encode(['success' => true]);
        }
        return json_encode(['success' => false, 'message' => 'Error al eliminar el talle']);
    }

    public function obtenerTallesProducto($producto_id) {
        $talles = $this->productoTalle->obtenerPorProducto($producto_id);
        return json_encode(['success' => true, 'data' => $talles]);
    }

    public function asignarTalleProducto($producto_id, $talle_id) {
        if ($this->productoTalle->asignarTalle($producto_id, $talle_id)) {
            return json_encode(['success' => true]);
        }
        return json_encode(['success' => false, 'message' => 'Error al asignar el talle al producto']);
    }

    public function quitarTalleProducto($producto_id, $talle_id) {
        if ($this->productoTalle->quitarTalle($producto_id, $talle_id)) {
            return json_encode(['success' => true]);
        }
        return json_encode(['success' => false, 'message' => 'Error al quitar el talle del producto']);
    }
} 
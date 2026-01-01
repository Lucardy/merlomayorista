<?php
require_once __DIR__ . '/../models/Stock.php';
require_once __DIR__ . '/../utils/Response.php';

class StockController {
    private $stock;

    public function __construct() {
        $this->stock = new Stock();
    }

    public function obtenerStockProducto($producto_id) {
        try {
            $stock = $this->stock->obtenerPorProducto($producto_id);
            Response::success($stock, 'Stock obtenido');
        } catch (Exception $e) {
            Response::serverError('Error al obtener stock: ' . $e->getMessage());
        }
    }

    public function actualizarStock($producto_id, $talle_id, $cantidad) {
        try {
            if ($this->stock->actualizarStock($producto_id, $talle_id, $cantidad)) {
                Response::success(null, 'Stock actualizado');
            } else {
                Response::error('Error al actualizar el stock');
            }
        } catch (Exception $e) {
            Response::serverError('Error al actualizar el stock: ' . $e->getMessage());
        }
    }

    public function registrarMovimiento($datos) {
        try {
            if (empty($datos['producto_id']) || empty($datos['talle_id']) || 
                empty($datos['cantidad']) || empty($datos['tipo'])) {
                return Response::error('Faltan datos requeridos', 422);
            }
            if ($this->stock->registrarMovimiento(
                $datos['producto_id'],
                $datos['talle_id'],
                $datos['cantidad'],
                $datos['tipo'],
                $datos['observacion'] ?? ''
            )) {
                Response::success(null, 'Movimiento registrado');
            } else {
                Response::error('Error al registrar el movimiento');
            }
        } catch (Exception $e) {
            Response::serverError('Error al registrar el movimiento: ' . $e->getMessage());
        }
    }

    public function obtenerHistorial($producto_id = null, $talle_id = null) {
        try {
            $historial = $this->stock->obtenerHistorial($producto_id, $talle_id);
            Response::success($historial, 'Historial de stock');
        } catch (Exception $e) {
            Response::serverError('Error al obtener historial: ' . $e->getMessage());
        }
    }
} 
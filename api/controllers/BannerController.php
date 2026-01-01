<?php
require_once __DIR__ . '/../models/Banner.php';
require_once __DIR__ . '/../utils/Response.php';

class BannerController {
    private $modelo;

    public function __construct() {
        $this->modelo = new Banner();
    }

    public function listar($soloActivos = true) {
        try {
            $data = $soloActivos ? $this->modelo->listarActivos() : $this->modelo->listarTodos();
            Response::success($data, 'Banners obtenidos');
        } catch (Exception $e) {
            Response::serverError('Error al obtener banners: ' . $e->getMessage());
        }
    }

    public function crear($datos) {
        try {
            $this->modelo->titulo = $datos->titulo ?? null;
            $this->modelo->descripcion = $datos->descripcion ?? null;
            $this->modelo->imagen = $datos->imagen; // ruta relativa a uploads/banners
            $this->modelo->url = $datos->url ?? null;
            $this->modelo->orden = $datos->orden ?? 0;
            $this->modelo->activo = isset($datos->activo) ? (int)$datos->activo : 1;

            if (!$this->modelo->imagen) {
                return Response::error('La imagen es requerida');
            }

            if ($this->modelo->crear()) {
                Response::success(['id' => $this->modelo->id], 'Banner creado');
            } else {
                Response::error('No se pudo crear el banner');
            }
        } catch (Exception $e) {
            Response::serverError('Error al crear banner: ' . $e->getMessage());
        }
    }

    public function actualizar($id, $datos) {
        try {
            $this->modelo->id = (int)$id;
            $this->modelo->titulo = $datos->titulo ?? null;
            $this->modelo->descripcion = $datos->descripcion ?? null;
            $this->modelo->imagen = $datos->imagen; // ruta relativa
            $this->modelo->url = $datos->url ?? null;
            $this->modelo->orden = $datos->orden ?? 0;
            $this->modelo->activo = isset($datos->activo) ? (int)$datos->activo : 1;

            if ($this->modelo->actualizar()) {
                Response::success(null, 'Banner actualizado');
            } else {
                Response::error('No se pudo actualizar el banner');
            }
        } catch (Exception $e) {
            Response::serverError('Error al actualizar banner: ' . $e->getMessage());
        }
    }

    public function eliminar($id) {
        try {
            $this->modelo->id = (int)$id;
            if ($this->modelo->eliminar()) {
                Response::success(null, 'Banner eliminado');
            } else {
                Response::error('No se pudo eliminar el banner');
            }
        } catch (Exception $e) {
            Response::serverError('Error al eliminar banner: ' . $e->getMessage());
        }
    }
}



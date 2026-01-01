<?php
require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/Response.php';

class ImageHandler {
    private $uploadDir;
    private $subfolder = '';
    private $allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/avif'];
    private $maxFileSize = 1048576; // 1MB
    private $maxWidth = 1920;
    private $maxHeight = 1080;
    private $useGD;

    public function __construct($customDir = null, $subfolder = null) {
        // Verificar si la extensión GD está disponible
        $this->useGD = extension_loaded('gd');
        if (!$this->useGD) {
            error_log('La extensión GD no está habilitada en PHP');
        }

        // Definir la ruta base para las imágenes
        $baseDir = __DIR__ . '/../uploads/';

        // Si se pasa un directorio custom, usarlo; si además se pasa subcarpeta, guardarla para la ruta relativa
        if ($customDir) {
            $this->uploadDir = rtrim($customDir, '/\\') . DIRECTORY_SEPARATOR;
            $this->subfolder = $subfolder ? trim($subfolder, '/\\') : '';
        } else {
            // Usar el directorio de productos por defecto
            $this->uploadDir = $baseDir . 'productos/';
            $this->subfolder = 'productos';
        }

        // Crear el directorio si no existe
        if (!file_exists($this->uploadDir)) {
            if (!mkdir($this->uploadDir, 0777, true)) {
                throw new Exception('No se pudo crear el directorio de uploads');
            }
        }

        // Verificar permisos de escritura (con workaround para Windows)
        if (PHP_OS === 'WINNT') {
            // En Windows, intentar crear un archivo de prueba en lugar de usar is_writable()
            $test_file = $this->uploadDir . '/test_write_' . uniqid() . '.tmp';
            $test_result = @file_put_contents($test_file, 'test');
            if ($test_result === false) {
                throw new Exception('El directorio de uploads no tiene permisos de escritura');
            }
            // Limpiar archivo de prueba
            @unlink($test_file);
        } else {
            // En sistemas Unix/Linux, usar is_writable()
            if (!is_writable($this->uploadDir)) {
                throw new Exception('El directorio de uploads no tiene permisos de escritura');
            }
        }
    }

    public function uploadImage($file) {
        // Validar que el archivo existe
        if (!isset($file) || !is_array($file)) {
            throw new Exception('No se proporcionó ningún archivo');
        }

        // Validar tipo de archivo (MIME)
        if (!in_array($file['type'], $this->allowedTypes)) {
            throw new Exception('Tipo de archivo no permitido. Solo se permiten JPG/JPEG, PNG, WEBP y AVIF.');
        }

        // Validar tamaño
        if ($file['size'] > $this->maxFileSize) {
            throw new Exception('El archivo es demasiado grande. Máximo 1MB permitido.');
        }

        // Generar nombre único y seguro
        $extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
        $fileName = uniqid() . '_' . time() . '.' . $extension;
        $targetPath = $this->uploadDir . $fileName;

        if ($this->useGD) {
            // Procesar y guardar la imagen usando GD
            $image = $this->processImage($file['tmp_name']);
            if (!$image) {
                throw new Exception('Error al procesar la imagen.');
            }

            // Guardar la imagen procesada
            $success = false;
            switch ($file['type']) {
                case 'image/jpeg':
                case 'image/jpg':
                    $success = imagejpeg($image, $targetPath, 85);
                    break;
                case 'image/png':
                    $success = imagepng($image, $targetPath, 8);
                    break;
                case 'image/webp':
                    $success = imagewebp($image, $targetPath, 85);
                    break;
                case 'image/avif':
                    // AVIF requiere PHP 8.1+ y la extensión GD con soporte AVIF
                    if (function_exists('imageavif')) {
                        $success = imageavif($image, $targetPath, 85);
                    } else {
                        // Fallback: convertir a JPEG si AVIF no está disponible
                        $success = imagejpeg($image, $targetPath, 85);
                    }
                    break;
            }

            imagedestroy($image);

            if (!$success) {
                throw new Exception('Error al guardar la imagen');
            }
        } else {
            // Si GD no está disponible, simplemente mover el archivo
            if (!move_uploaded_file($file['tmp_name'], $targetPath)) {
                throw new Exception('Error al mover el archivo subido');
            }
        }

        // Devolver la ruta relativa desde la raíz del servidor
        $prefix = 'uploads/';
        if (!empty($this->subfolder)) {
            $prefix .= $this->subfolder . '/';
        }
        return $prefix . $fileName;
    }

    private function processImage($tmpName) {
        if (!$this->useGD) {
            throw new Exception('La extensión GD no está habilitada');
        }

        if (!file_exists($tmpName)) {
            throw new Exception('El archivo temporal no existe');
        }

        $image = null;
        $info = getimagesize($tmpName);

        if ($info === false) {
            throw new Exception('No se pudo obtener información de la imagen');
        }

        switch ($info['mime']) {
            case 'image/jpeg':
            case 'image/jpg':
                $image = imagecreatefromjpeg($tmpName);
                break;
            case 'image/png':
                $image = imagecreatefrompng($tmpName);
                break;
            case 'image/webp':
                $image = imagecreatefromwebp($tmpName);
                break;
            case 'image/avif':
                // AVIF requiere PHP 8.1+ y la extensión GD con soporte AVIF
                if (function_exists('imagecreatefromavif')) {
                    $image = imagecreatefromavif($tmpName);
                } else {
                    throw new Exception('Formato AVIF no soportado en este servidor. Se requiere PHP 8.1+ con soporte AVIF.');
                }
                break;
            default:
                throw new Exception('Tipo de imagen no soportado');
        }

        if (!$image) {
            throw new Exception('Error al crear la imagen desde el archivo');
        }

        // Redimensionar si es necesario
        $width = imagesx($image);
        $height = imagesy($image);

        if ($width > $this->maxWidth || $height > $this->maxHeight) {
            $ratio = min($this->maxWidth / $width, $this->maxHeight / $height);
            $newWidth = round($width * $ratio);
            $newHeight = round($height * $ratio);

            $newImage = imagecreatetruecolor($newWidth, $newHeight);
            
            // Preservar transparencia para PNG y AVIF
            if ($info['mime'] === 'image/png' || $info['mime'] === 'image/avif') {
                imagealphablending($newImage, false);
                imagesavealpha($newImage, true);
            }

            imagecopyresampled(
                $newImage, $image,
                0, 0, 0, 0,
                $newWidth, $newHeight,
                $width, $height
            );

            imagedestroy($image);
            return $newImage;
        }

        return $image;
    }

    public function deleteImage($path) {
        if (empty($path)) {
            return false;
        }

        $fullPath = __DIR__ . '/../' . $path;
        
        // Verificar que la ruta está dentro del directorio de uploads
        if (strpos(realpath($fullPath), realpath($this->uploadDir)) !== 0) {
            throw new Exception('Ruta de imagen no válida');
        }

        if (file_exists($fullPath)) {
            return unlink($fullPath);
        }
        return false;
    }

    public function updateImage($oldImagePath, $newFile) {
        try {
            // Eliminar la imagen anterior si existe
            if (!empty($oldImagePath)) {
                $this->deleteImage($oldImagePath);
            }

            // Subir la nueva imagen
            return $this->uploadImage($newFile);
        } catch (Exception $e) {
            throw new Exception('Error al actualizar la imagen: ' . $e->getMessage());
        }
    }
}
?> 
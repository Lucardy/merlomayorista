<?php
class Response {
    public static function json($data, $status = 200) {
        header('Content-Type: application/json');
        http_response_code($status);
        echo json_encode($data);
        exit();
    }

    public static function success($data = null, $message = 'Operación exitosa') {
        http_response_code(200);
        echo json_encode([
            'success' => true,
            'message' => $message,
            'data' => $data
        ]);
        exit;
    }

    public static function created($data = null, $message = 'Recurso creado exitosamente') {
        http_response_code(201);
        echo json_encode([
            'success' => true,
            'message' => $message,
            'data' => $data
        ]);
        exit;
    }

    public static function error($message = 'Error en la operación', $code = 400) {
        // Asegurar que el código sea un entero
        $code = (int) $code;
        http_response_code($code);
        echo json_encode([
            'success' => false,
            'message' => $message
        ]);
        exit;
    }

    public static function notFound($message = 'Recurso no encontrado') {
        self::error($message, 404);
    }

    public static function unauthorized($message = 'No autorizado') {
        self::error($message, 401);
    }

    public static function forbidden($message = 'Acceso denegado') {
        self::error($message, 403);
    }

    public static function methodNotAllowed($message = 'Método no permitido') {
        self::error($message, 405);
    }

    public static function serverError($message = 'Error interno del servidor') {
        self::error($message, 500);
    }

    public static function validationError($errors) {
        http_response_code(422);
        echo json_encode([
            'success' => false,
            'message' => 'Error de validación',
            'errors' => $errors
        ]);
        exit;
    }
} 
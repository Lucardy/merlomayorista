<?php


// Detectar entorno automáticamente basándose en el dominio
$host = $_SERVER['HTTP_HOST'] ?? 'localhost';
$isProduction = strpos($host, 'merlomayorista.com') !== false;
define('ENVIRONMENT', $isProduction ? 'production' : 'development');

// Configuración de URLs
$config = [
    'development' => [
        'base_url' => 'http://localhost/merlomayorista',
        'api_url' => 'http://localhost/merlomayorista/api'
    ],
    'production' => [
        'base_url' => 'https://merlomayorista.com',
        'api_url' => 'https://merlomayorista.com/api'
    ]
];

// Configuración de la base de datos
$db_config = [
    'development' => [
        'host' => 'localhost',
        'db_name' => 'merlomayorista',
        'username' => 'root',
        'password' => ''
    ],
    'production' => [
        'host' => 'localhost',
        'db_name' => 'u239851822_merlomayorista',
        'username' => 'u239851822_lucardy11',
        'password' => 'i8P>519=Zq'
    ]
];

// Constantes globales
define('BASE_URL', $config[ENVIRONMENT]['base_url']);
define('API_URL', $config[ENVIRONMENT]['api_url']);

// Configuración de CORS
$allowed_origins = [
    'http://localhost:5173', // Para desarrollo con Vite
    'http://localhost/merlomayorista',
    'https://merlomayorista.com',
    'https://www.merlomayorista.com'
];

define('ALLOWED_ORIGINS', $allowed_origins);

// Configuración de rutas de archivos
define('ROOT_PATH', dirname(__DIR__));
define('UPLOADS_PATH', ROOT_PATH . '/uploads');
define('IMAGES_PATH', UPLOADS_PATH . '/images');

// Crear directorios si no existen
if (!file_exists(UPLOADS_PATH)) {
    mkdir(UPLOADS_PATH, 0777, true);
}
if (!file_exists(IMAGES_PATH)) {
    mkdir(IMAGES_PATH, 0777, true);
}
?> 
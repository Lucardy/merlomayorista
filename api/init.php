<?php
// Directorios necesarios
$directories = [
    __DIR__ . '/uploads',
    __DIR__ . '/uploads/productos',
    __DIR__ . '/uploads/temp'
];

// Crear directorios si no existen
foreach ($directories as $dir) {
    if (!file_exists($dir)) {
        if (!mkdir($dir, 0777, true)) {
            die("Error: No se pudo crear el directorio $dir");
        }
        chmod($dir, 0777);
    }
}

// Crear archivo .htaccess para proteger el directorio de uploads
$htaccess = __DIR__ . '/uploads/.htaccess';
if (!file_exists($htaccess)) {
    $content = "Options -Indexes\n";
    $content .= "<FilesMatch \"\\.(php|php3|php4|php5|phtml|pl|py|jsp|asp|htm|html|shtml|sh|cgi)$\">\n";
    $content .= "Order Deny,Allow\n";
    $content .= "Deny from all\n";
    $content .= "</FilesMatch>\n";
    $content .= "<FilesMatch \"\\.(jpg|jpeg|png|gif|webp)$\">\n";
    $content .= "Order Allow,Deny\n";
    $content .= "Allow from all\n";
    $content .= "</FilesMatch>\n";
    
    file_put_contents($htaccess, $content);
}

echo "Inicialización completada con éxito.\n"; 
# 🚀 Guía de Despliegue a Producción

## 📋 Preparación

### 1. **Configurar Variables de Entorno**

Copia el archivo de ejemplo y configúralo con tus datos reales:

```bash
# En el servidor de producción
cp env.production.example .env
```

Edita el archivo `.env` con tus datos reales:

```env
# Configuración del Frontend para PRODUCCIÓN
VITE_API_URL=https://merlomayorista.com/api
VITE_BASENAME=/

# Configuración del Backend para PRODUCCIÓN
APP_ENV=production
BASE_URL=https://merlomayorista.com
API_URL=https://merlomayorista.com/api
ALLOWED_ORIGINS=https://merlomayorista.com,https://www.merlomayorista.com

# Configuración de Base de Datos para PRODUCCIÓN
DB_HOST=localhost
DB_NAME=u239851822_merlomayorista
DB_USERNAME=u239851822_lucardy11
DB_PASSWORD=i8P>519=Zq

# Configuración adicional para producción
VITE_APP_ENV=production
VITE_APP_DEBUG=false
VITE_APP_TITLE=Merlo Mayorista
```

### 2. **Configurar Base de Datos**

1. Crear la base de datos en el servidor
2. Importar los scripts SQL desde `api/database/`
3. Ejecutar en orden:
   - `00_create_database.sql`
   - `01_schema.sql`
   - `02_seed_core.sql`
   - `06_add_codigo_column.sql`

### 3. **Configurar Permisos de Archivos**

```bash
# En el servidor
chmod 755 api/uploads/
chmod 755 api/uploads/images/
chmod 755 api/uploads/imports/
chmod 755 api/uploads/productos/
chmod 755 api/uploads/temp/
```

## 🏗️ Construcción del Frontend

### 1. **Instalar Dependencias**

```bash
npm install
```

### 2. **Construir para Producción**

```bash
npm run build
```

### 3. **Subir Archivos**

Sube la carpeta `dist/` al directorio público de tu servidor web.

## 🔧 Configuración del Backend

### 1. **Instalar Dependencias PHP (si usas Composer)**

```bash
cd api
composer install --no-dev --optimize-autoloader
```

### 2. **Configurar PHP**

Asegúrate de que tu servidor tenga:
- PHP 7.4 o superior
- Extensión PDO MySQL habilitada
- Extensión GD para imágenes (opcional)
- Extensión ZIP para importación Excel (opcional)

### 3. **Configurar .htaccess (Apache)**

Crea un archivo `.htaccess` en la raíz del proyecto:

```apache
RewriteEngine On

# Redirigir todas las peticiones a index.html (SPA)
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^(.*)$ /index.html [L]

# Configuración de CORS para API
<IfModule mod_headers.c>
    Header always set Access-Control-Allow-Origin "*"
    Header always set Access-Control-Allow-Methods "GET, POST, PUT, DELETE, OPTIONS"
    Header always set Access-Control-Allow-Headers "Content-Type, Authorization"
</IfModule>
```

## 🌐 Configuración del Dominio

### 1. **Configurar DNS**

Apunta tu dominio a la IP del servidor.

### 2. **Configurar SSL/HTTPS**

Es **OBLIGATORIO** para producción. Usa Let's Encrypt o tu proveedor de SSL.

### 3. **Configurar Virtual Host (Apache)**

```apache
<VirtualHost *:80>
    ServerName merlomayorista.com
    ServerAlias www.merlomayorista.com
    DocumentRoot /ruta/a/tu/proyecto
    
    <Directory /ruta/a/tu/proyecto>
        AllowOverride All
        Require all granted
    </Directory>
    
    # Redirigir a HTTPS
    RewriteEngine On
    RewriteCond %{HTTPS} off
    RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
</VirtualHost>

<VirtualHost *:443>
    ServerName merlomayorista.com
    ServerAlias www.merlomayorista.com
    DocumentRoot /ruta/a/tu/proyecto
    
    SSLEngine on
    SSLCertificateFile /ruta/al/certificado.crt
    SSLCertificateKeyFile /ruta/a/la/clave.key
    
    <Directory /ruta/a/tu/proyecto>
        AllowOverride All
        Require all granted
    </Directory>
</VirtualHost>
```

## ✅ Verificación

### 1. **Probar la API**

```bash
curl https://merlomayorista.com/api/endpoints/productos/read.php
```

### 2. **Probar el Frontend**

Visita `https://merlomayorista.com` y verifica que:
- La aplicación carga correctamente
- Las imágenes se muestran
- Los formularios funcionan
- La importación de Excel funciona

### 3. **Verificar Logs**

Revisa los logs de error de PHP y Apache para detectar problemas.

## 🔒 Seguridad

### 1. **Ocultar Archivos Sensibles**

Asegúrate de que estos archivos no sean accesibles públicamente:
- `.env`
- `api/config/`
- `api/vendor/`
- `node_modules/`

### 2. **Configurar Firewall**

Bloquea puertos innecesarios y permite solo HTTP/HTTPS.

### 3. **Backups Regulares**

Configura backups automáticos de:
- Base de datos
- Archivos de imágenes
- Configuraciones

## 🚨 Troubleshooting

### **Error 500 en API**
- Verificar permisos de archivos
- Revisar logs de PHP
- Verificar configuración de base de datos

### **CORS Errors**
- Verificar configuración de `ALLOWED_ORIGINS`
- Asegurar que el dominio esté incluido

### **Imágenes no se cargan**
- Verificar permisos de carpeta `uploads/`
- Verificar rutas en la configuración

### **Importación de Excel falla**
- Verificar que PhpSpreadsheet esté instalado
- Verificar permisos de carpeta `uploads/imports/`

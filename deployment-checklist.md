# 📋 Lista de Verificación para Despliegue - Merlo Mayorista

## ✅ **Archivos que DEBEN subirse al hosting:**

### **Frontend (carpeta `dist/`):**
- ✅ Todo el contenido de `dist/` (ya generado con `npm run build`)

### **Backend (carpeta `api/`):**
- ✅ `api/config/config.php` (actualizado con carga de .env)
- ✅ `api/config/database.php`
- ✅ `api/config/constants.php`
- ✅ `api/config/cors.php`
- ✅ `api/config/error_log.php`
- ✅ `api/controllers/` (todos los controladores)
- ✅ `api/endpoints/` (todos los endpoints)
- ✅ `api/uploads/` (carpeta con permisos 755)
- ✅ `api/logs/` (carpeta con permisos 755)

### **Archivos de configuración:**
- ✅ `.htaccess` (para URL rewriting)
- ✅ `.env` (crear manualmente en el servidor)

### **Scripts de diagnóstico:**
- ✅ `debug-production.php`
- ✅ `check-env.php`
- ✅ `create-env.php`

## 🔧 **Pasos para el despliegue:**

### **1. Limpiar hosting:**
- Borrar todo el contenido actual del hosting

### **2. Subir archivos:**
- Subir todo el contenido de `dist/` a la raíz del hosting
- Subir la carpeta `api/` completa
- Subir `.htaccess`
- Subir los scripts de diagnóstico

### **3. Crear archivo .env en el servidor:**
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

### **4. Configurar permisos:**
```bash
chmod 644 .env
chmod 755 api/uploads/
chmod 755 api/uploads/images/
chmod 755 api/uploads/imports/
chmod 755 api/uploads/productos/
chmod 755 api/uploads/temp/
chmod 755 api/logs/
```

### **5. Verificar configuración:**
- Ejecutar: `https://merlomayorista.com/debug-production.php`
- Debería mostrar:
  - ✅ Archivo .env existe
  - ✅ Entorno: production
  - ✅ Base URL: https://merlomayorista.com
  - ✅ Conexión a base de datos exitosa

## 🎯 **Resultado esperado:**
- ✅ Sitio web funcionando en `https://merlomayorista.com`
- ✅ API funcionando en `https://merlomayorista.com/api`
- ✅ Sin errores 500
- ✅ Base de datos conectada correctamente
- ✅ Importación de productos funcionando

## 🚨 **Si hay problemas:**
1. Verificar que el archivo `.env` existe y tiene el contenido correcto
2. Verificar permisos de carpetas
3. Revisar logs de error en `api/logs/error.log`
4. Ejecutar scripts de diagnóstico

# 🚀 Instrucciones de Despliegue - Merlo Mayorista

## ❌ **PROBLEMA ACTUAL:**
La web no funciona correctamente en rutas como `/productos` porque los archivos de React no están en la ubicación correcta en el servidor.

## ✅ **SOLUCIÓN:**

### **1. Archivos que DEBES subir al servidor:**

#### **📁 Frontend (carpeta `dist/`):**
```
dist/
├── index.html ✅ (con referencias correctas a archivos con hash)
├── assets/ ✅ (todos los archivos JS/CSS con hash)
├── logo-merlo.png ✅
├── robots.txt ✅
├── sitemap.xml ✅
└── [otros archivos de configuración] ✅
```

#### **📁 Backend (carpeta `api/`):**
```
api/
├── config/ ✅
├── controllers/ ✅
├── endpoints/ ✅
├── models/ ✅
├── uploads/ ✅
└── [todos los archivos PHP] ✅
```

#### **📄 Archivos de configuración:**
```
.htaccess ✅
.env ✅ (crear en el servidor)
```

### **2. Pasos para el despliegue:**

#### **Paso 1: Limpiar el servidor**
- Borrar TODO el contenido actual del hosting
- Asegurarte de que esté completamente vacío

#### **Paso 2: Subir archivos del Frontend**
- Subir **TODO** el contenido de la carpeta `dist/` a la **RAÍZ** del hosting
- Esto incluye:
  - `index.html` (con referencias correctas a archivos con hash)
  - Carpeta `assets/` completa
  - Todos los archivos de configuración

#### **Paso 3: Subir archivos del Backend**
- Subir la carpeta `api/` completa a la raíz del hosting
- Asegurarte de que quede como: `tu-dominio.com/api/`

#### **Paso 4: Subir archivos de configuración**
- Subir `.htaccess` a la raíz del hosting
- Crear archivo `.env` en la raíz del hosting con la configuración de producción

#### **Paso 5: Configurar permisos**
```bash
chmod 644 .env
chmod 755 api/uploads/
chmod 755 api/uploads/images/
chmod 755 api/uploads/imports/
chmod 755 api/uploads/productos/
```

### **3. Estructura final en el servidor:**
```
tu-dominio.com/
├── index.html ✅ (desde dist/)
├── assets/ ✅ (desde dist/)
├── logo-merlo.png ✅ (desde dist/)
├── robots.txt ✅ (desde dist/)
├── sitemap.xml ✅ (desde dist/)
├── .htaccess ✅
├── .env ✅
└── api/ ✅
    ├── config/
    ├── controllers/
    ├── endpoints/
    └── uploads/
```

### **4. Verificación:**

#### **✅ URLs que deben funcionar:**
- `https://merlomayorista.com/` ✅
- `https://merlomayorista.com/productos` ✅
- `https://merlomayorista.com/carrito` ✅
- `https://merlomayorista.com/contacto` ✅
- `https://merlomayorista.com/admin` ✅

#### **✅ API que debe funcionar:**
- `https://merlomayorista.com/api/productos` ✅
- `https://merlomayorista.com/api/categorias` ✅

### **5. Archivo .env para producción:**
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

## 🎯 **RESULTADO ESPERADO:**
Después de seguir estos pasos, todas las rutas de React Router funcionarán correctamente, incluyendo:
- Navegación directa a `/productos`
- Recarga de página en cualquier ruta
- Funcionamiento completo del SPA

## 🔍 **Diagnóstico:**
Si después del despliegue sigues teniendo problemas:
1. Verifica que el `index.html` en el servidor tenga las referencias correctas a archivos con hash
2. Verifica que la carpeta `assets/` esté en la raíz del hosting
3. Verifica que el `.htaccess` esté configurado correctamente
4. Revisa los logs de error del servidor

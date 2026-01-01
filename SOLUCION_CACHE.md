# 🔧 Solución para Problemas de Caché en Desarrollo

## Problema
La aplicación no carga correctamente en `http://localhost:5173/` y requiere forzar el caché con `Ctrl+F5` para funcionar.

## ✅ Soluciones Implementadas

### 1. Configuración de Vite Actualizada
Se han agregado headers anti-caché en `vite.config.js`:
```javascript
server: {
  headers: {
    'Cache-Control': 'no-cache, no-store, must-revalidate',
    'Pragma': 'no-cache',
    'Expires': '0'
  }
}
```

### 2. Meta Tags Anti-Caché
Se agregaron meta tags en `index.html`:
```html
<meta http-equiv="Cache-Control" content="no-cache, no-store, must-revalidate" />
<meta http-equiv="Pragma" content="no-cache" />
<meta http-equiv="Expires" content="0" />
```

### 3. Scripts de Limpieza
Nuevos scripts disponibles en `package.json`:
- `npm run dev:clean` - Limpia caché de Vite y reinicia
- `npm run dev:clear` - Limpia caché y dist, luego reinicia
- `npm run dev:fresh` - Limpieza completa (caché npm + Vite + dist)

### 4. Variables de Entorno
Archivo `env.development` creado con configuración específica para desarrollo.

## 🚀 Pasos para Solucionar

### Opción 1: Limpieza Rápida
```bash
npm run dev:clean
```

### Opción 2: Limpieza Completa
```bash
npm run dev:fresh
```

### Opción 3: Limpieza Manual
```bash
# Detener el servidor (Ctrl+C)
npm cache clean --force
rimraf node_modules/.vite dist
npm run dev
```

## 🔍 Diagnóstico

### Archivo de Debug
Se creó `debug.html` para diagnosticar problemas:
1. Abre `http://localhost:5173/debug.html` en tu navegador
2. Revisa la información del sistema y estado de la red
3. Prueba la conexión con la API

### Verificaciones Adicionales

#### 1. Verificar Puerto
Asegúrate de que el puerto 5173 no esté siendo usado por otra aplicación:
```bash
# Windows
netstat -ano | findstr :5173

# Linux/Mac
lsof -i :5173
```

#### 2. Verificar Firewall
Asegúrate de que el firewall no esté bloqueando el puerto 5173.

#### 3. Verificar Navegador
- Limpia el caché del navegador manualmente
- Prueba en modo incógnito
- Prueba con otro navegador

## 🛠️ Configuraciones Adicionales

### Configuración del Navegador
Para Chrome/Edge, puedes agregar estas flags al iniciar:
```
--disable-web-security --disable-features=VizDisplayCompositor
```

### Configuración de Desarrollo
El servidor ahora incluye:
- `host: true` - Permite acceso desde otros dispositivos
- `hmr.overlay: true` - Muestra errores en overlay
- Headers anti-caché

## 📝 Logs Útiles

### Verificar Logs de Vite
En la terminal donde ejecutas `npm run dev`, busca errores como:
- "Port 5173 is already in use"
- "Cannot find module"
- "EADDRINUSE"

### Verificar Logs del Navegador
1. Abre DevTools (F12)
2. Ve a la pestaña Console
3. Busca errores de red o JavaScript

## 🔄 Si el Problema Persiste

### 1. Reinstalar Dependencias
```bash
rm -rf node_modules package-lock.json
npm install
```

### 2. Verificar Versiones
```bash
node --version
npm --version
```

### 3. Usar Puerto Diferente
Modifica `vite.config.js`:
```javascript
server: {
  port: 3000, // Cambiar a otro puerto
}
```

### 4. Verificar Antivirus
Algunos antivirus pueden interferir con el servidor de desarrollo.

## 📞 Soporte

Si el problema persiste después de intentar todas las soluciones:
1. Ejecuta `npm run dev:fresh`
2. Abre `debug.html` y comparte los resultados
3. Comparte los logs de la terminal y del navegador

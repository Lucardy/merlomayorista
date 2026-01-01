# Merlo Mayorista

Una aplicación web moderna para la gestión de productos y ventas mayoristas.

## Estructura del Proyecto

```
merlomayorista/
├── api/                    # Backend PHP
├── src/                    # Frontend React
├── public/                 # Archivos estáticos
└── ...
```

## Configuración del Entorno

### Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto basado en `env.example`:

```env
# Configuración del Frontend
VITE_API_URL=http://localhost/merlomayorista/api
VITE_BASENAME=/merlomayorista

# Configuración del Backend (opcional, para producción)
APP_ENV=development
BASE_URL=http://localhost/merlomayorista
API_URL=http://localhost/merlomayorista/api
ALLOWED_ORIGINS=http://localhost:5173,http://localhost/merlomayorista

# Configuración de Base de Datos
DB_HOST=localhost
DB_NAME=merlomayorista
DB_USERNAME=root
DB_PASSWORD=
```

## Instalación y Configuración

### Frontend (React + Vite)

1. Instalar dependencias:
```bash
npm install
```

2. Configurar el entorno:
```bash
cp env.example .env
```

3. Ejecutar en desarrollo:
```bash
npm run dev
```

### Backend (PHP)

1. Configurar el servidor web (Apache/Nginx) para apuntar a la carpeta `api/`
2. Crear la base de datos MySQL llamada `merlomayorista`
3. Ejecutar los scripts de base de datos en `api/database/` en este orden:
   - `00_create_database.sql` - Crear la base de datos (si no existe)
   - `01_schema.sql` - Estructura de tablas
   - `02_seed_core.sql` - Datos básicos (roles, usuarios admin)
   - `03_seed_demo.sql` - Datos de ejemplo (opcional)

## URLs de Acceso

- **Frontend**: `http://localhost:5173` (desarrollo) o `http://localhost/merlomayorista` (producción)
- **Backend**: `http://localhost/merlomayorista/api`

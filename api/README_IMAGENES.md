# 🖼️ Sistema de Gestión Automática de Imágenes de Productos

## 📋 Descripción

Este sistema permite asignar automáticamente imágenes a los productos de la base de datos escaneando una carpeta donde las imágenes están nombradas con los códigos de los productos.

## 🚀 Características

- ✅ **Escaneo automático** de carpeta de imágenes
- ✅ **Asignación inteligente** basada en códigos de productos
- ✅ **Prevención de duplicados** (no reasigna imágenes existentes)
- ✅ **Estadísticas en tiempo real** de cobertura de imágenes
- ✅ **Limpieza de imágenes huérfanas** (elimina referencias a archivos inexistentes)
- ✅ **Interfaz web** para gestión visual
- ✅ **API REST** para integración

## 📁 Estructura de Archivos

```
api/
├── imagenes_productos/          # Carpeta donde colocar las imágenes
├── controllers/
│   └── ImagenesController.php   # Lógica principal del sistema
├── endpoints/imagenes/
│   └── scan.php                 # API endpoint
├── test_imagenes.php            # Script de prueba
└── README_IMAGENES.md           # Esta documentación
```

## 📝 Instrucciones de Uso

### 1. Preparar las Imágenes

1. **Crear la carpeta**: `api/imagenes_productos/`
2. **Colocar las imágenes** con nombres que empiecen con el código del producto
3. **Formatos soportados**: JPG, JPEG, PNG, GIF, WEBP

### 2. Convención de Nombres

Los archivos deben seguir esta estructura:
```
[código_producto][_descripción_opcional].[extensión]
```

**Ejemplos válidos:**
- `06397.jpg` ✅
- `2343_producto.png` ✅
- `1_imagen_principal.jpeg` ✅
- `12345_imagen_secundaria.webp` ✅

**Ejemplos inválidos:**
- `producto_06397.jpg` ❌ (código no al inicio)
- `IMG_06397.jpg` ❌ (código no al inicio)
- `06397A.jpg` ❌ (código con letras)

### 3. Usar el Sistema

#### Opción A: Interfaz Web
1. Navegar a la página de gestión de imágenes
2. Hacer clic en "🔍 Escanear y Asignar Imágenes"
3. Revisar las estadísticas y resultados

#### Opción B: API REST

**Obtener estadísticas:**
```bash
GET /api/endpoints/imagenes/scan.php?accion=estadisticas
```

**Escanear imágenes:**
```bash
POST /api/endpoints/imagenes/scan.php?accion=escanear
```

**Limpiar imágenes huérfanas:**
```bash
POST /api/endpoints/imagenes/scan.php?accion=limpiar
```

#### Opción C: Script de Prueba
```bash
php api/test_imagenes.php
```

## 🔧 Funcionalidades

### Escaneo Automático
- Busca todos los archivos de imagen en la carpeta
- Extrae el código del producto del nombre del archivo
- Busca el producto correspondiente en la base de datos
- Asigna la imagen al producto si existe
- Marca la primera imagen como principal

### Estadísticas
- Total de productos en la base de datos
- Productos con imágenes asignadas
- Productos sin imágenes
- Porcentaje de cobertura
- Total de archivos en la carpeta
- Total de imágenes asignadas

### Limpieza de Imágenes Huérfanas
- Identifica imágenes en la BD que no existen en la carpeta
- Elimina las referencias de la base de datos
- Mantiene la integridad de los datos

## 📊 Respuestas de la API

### Estadísticas
```json
{
  "status": "success",
  "data": {
    "total_productos": 150,
    "productos_con_imagenes": 120,
    "productos_sin_imagenes": 30,
    "total_imagenes_asignadas": 180,
    "archivos_en_carpeta": 200,
    "porcentaje_cobertura": 80.0
  }
}
```

### Escaneo
```json
{
  "status": "success",
  "data": {
    "imagenes_asignadas": 25,
    "imagenes_no_encontradas": 5,
    "errores": ["Producto con código '99999' no encontrado para imagen: 99999.jpg"],
    "total_archivos": 30
  }
}
```

## 🛠️ Configuración

### Base de Datos
El sistema utiliza la tabla `imagenes_producto` existente:
```sql
CREATE TABLE imagenes_producto (
  id INT PRIMARY KEY AUTO_INCREMENT,
  producto_id INT NOT NULL,
  nombre_archivo VARCHAR(255) NULL,
  ruta VARCHAR(255) NOT NULL,
  es_principal TINYINT(1) NOT NULL DEFAULT 0,
  orden INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE
);
```

### Permisos de Archivos
Asegúrate de que PHP tenga permisos de lectura en la carpeta `imagenes_productos/`.

## 🔍 Solución de Problemas

### Error: "La carpeta de imágenes no existe"
- Verificar que existe `api/imagenes_productos/`
- Crear la carpeta si no existe

### Error: "Producto con código 'XXX' no encontrado"
- Verificar que el producto existe en la base de datos
- Confirmar que el código en el nombre del archivo es correcto

### Imágenes no se asignan
- Verificar permisos de lectura en la carpeta
- Revisar logs de error de PHP
- Confirmar formato de nombres de archivo

### Estadísticas no coinciden
- Ejecutar "Actualizar Estadísticas"
- Verificar que no hay imágenes huérfanas

## 📈 Mejores Prácticas

1. **Nombres de archivo**: Usar solo códigos numéricos al inicio
2. **Formatos**: Preferir JPG o PNG para mejor compatibilidad
3. **Tamaños**: Optimizar imágenes para web (máximo 2MB por archivo)
4. **Resolución**: Usar 800x600 o similar para mejor rendimiento
5. **Backup**: Hacer respaldo antes de ejecutar limpieza de huérfanas

## 🔄 Flujo de Trabajo Recomendado

1. **Preparar**: Colocar todas las imágenes en la carpeta
2. **Verificar**: Revisar estadísticas iniciales
3. **Escanear**: Ejecutar escaneo automático
4. **Revisar**: Verificar estadísticas finales
5. **Limpiar**: Eliminar imágenes huérfanas si es necesario
6. **Validar**: Confirmar que los productos tienen sus imágenes

## 📞 Soporte

Para problemas o consultas:
- Revisar logs de error de PHP
- Verificar permisos de archivos
- Confirmar estructura de nombres de archivo
- Validar integridad de la base de datos

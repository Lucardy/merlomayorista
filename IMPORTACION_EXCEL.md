# 📊 Importación de Productos desde Excel

## 🎯 Funcionalidad Implementada

Se ha implementado un sistema completo para importar productos desde archivos Excel (.xlsx, .xls) o CSV directamente desde la interfaz web del administrador.

## 🚀 Características

### ✅ **Funcionalidades Principales:**
- **Drag & Drop**: Arrastra y suelta archivos directamente
- **Múltiples formatos**: Soporta .xlsx, .xls y .csv
- **Validación automática**: Verifica formato y datos
- **Actualización inteligente**: Actualiza productos existentes por código
- **Reporte detallado**: Muestra estadísticas de importación
- **Manejo de errores**: Lista errores específicos por fila

### 📋 **Formato del Archivo:**
```
| Columna A | Columna B | Columna C |
|-----------|-----------|-----------|
| Código    | Descripción| Precio   |
| 1001      | Leche 2,00 LT - Marca Premium | $850.50 |
| 1002      | Aceite 1,5 L - Extra Virgen | $1200.00 |
```

**Nota importante:** El sistema ahora maneja correctamente nombres de productos que contienen comas y números (como "2,00 LT", "1,5 L", etc.).

## 🛠️ Instalación y Configuración

### **1. Base de Datos**
Ejecutar el script SQL para agregar la columna código:
```sql
-- Ejecutar: api/database/06_add_codigo_column.sql
ALTER TABLE productos ADD COLUMN codigo VARCHAR(50) NULL AFTER id;
CREATE UNIQUE INDEX idx_productos_codigo ON productos(codigo);
```

### **2. Dependencias PHP (Opcional)**
Para soporte completo de Excel, instalar PhpSpreadsheet:
```bash
cd api
composer require phpoffice/phpspreadsheet
```

### **3. Permisos de Archivos**
Asegurar que la carpeta de uploads tenga permisos de escritura:
```bash
chmod 755 api/uploads/imports/
```

## 📱 Uso del Sistema

### **Acceso:**
- URL: `http://localhost:5173/productos/importar`
- Solo administradores pueden acceder

### **Proceso de Importación:**
1. **Seleccionar archivo**: Drag & drop o clic en "Seleccionar archivo"
2. **Validación automática**: El sistema verifica formato y datos
3. **Procesamiento**: Los productos se importan/actualizan automáticamente
4. **Reporte**: Se muestra estadísticas detalladas

### **Comportamiento:**
- **Productos nuevos**: Se crean con estado "activo"
- **Productos existentes**: Se actualizan por código
- **Errores**: Se reportan por fila específica
- **Nombre**: Se genera automáticamente (primeros 50 caracteres de descripción)

## 🔧 Archivos Creados/Modificados

### **Backend (PHP):**
- `api/controllers/ImportController.php` - Controlador principal
- `api/endpoints/productos/import.php` - Endpoint de la API
- `api/database/06_add_codigo_column.sql` - Script de base de datos
- `api/config/constants.php` - Agregada constante PRODUCTO_CODIGO

### **Frontend (React):**
- `src/Components/Admin/ImportProductos/ImportProductos.jsx` - Componente principal
- `src/Components/Admin/ImportProductos/ImportProductos.css` - Estilos
- `src/App.jsx` - Agregada ruta `/productos/importar`

### **Archivos de Ejemplo:**
- `api/ejemplo_productos.csv` - Archivo de ejemplo para testing

## 🧪 Testing

### **Archivo de Prueba:**
Usar el archivo `api/ejemplo_productos.csv` para probar la funcionalidad:

```csv
codigo,descripcion,precio
PROD001,Arroz Integral 1kg - Marca Premium,850.50
PROD002,Aceite de Oliva Extra Virgen 500ml,1200.00
```

### **Verificación:**
1. Subir el archivo desde la interfaz
2. Verificar que los productos aparezcan en el catálogo
3. Revisar que el código sea único por producto

## ⚠️ Consideraciones Importantes

### **Seguridad:**
- Validación de tipos de archivo
- Límite de tamaño (10MB)
- Sanitización de datos
- Limpieza automática de archivos temporales

### **Rendimiento:**
- Procesamiento por lotes
- Manejo de memoria optimizado
- Timeout configurado para archivos grandes

### **Compatibilidad:**
- Funciona sin PhpSpreadsheet (solo CSV)
- Soporte completo con PhpSpreadsheet instalado
- Compatible con Excel 2007+ y CSV

## ✅ **Mejoras Recientes (v2.1)**

### **Detección Mejorada de Productos:**
- ✅ **Nombres con comas**: Ahora maneja correctamente productos como "Leche 2,00 LT" o "Aceite 1,5 L"
- ✅ **Detección robusta**: Mejor lógica para identificar códigos, descripciones y precios
- ✅ **Logging detallado**: Logs extensivos para debug y monitoreo
- ✅ **Validación mejorada**: Mejor manejo de casos edge y errores

### **Archivos de Prueba:**
- `api/test_productos_con_comas.csv` - Archivo de prueba con productos que contienen comas
- `api/test_import.php` - Script para probar la importación

### **Cómo Probar:**
```bash
cd api
php test_import.php
```

## 🔄 Próximas Mejoras

### **Funcionalidades Futuras:**
- [ ] Importación con categorías
- [ ] Importación con imágenes
- [ ] Plantilla Excel descargable
- [ ] Validación de stock
- [ ] Importación masiva de talles
- [ ] Log de importaciones
- [ ] Rollback de importaciones

### **Optimizaciones:**
- [ ] Procesamiento asíncrono
- [ ] Barra de progreso
- [ ] Validación previa de datos
- [ ] Exportación de errores

## 🆘 Solución de Problemas

### **Error: "Formato no soportado"**
- Verificar que el archivo sea .xlsx, .xls o .csv
- Asegurar que la extensión esté en minúsculas

### **Error: "Archivo demasiado grande"**
- Reducir el tamaño del archivo (máximo 10MB)
- Dividir en archivos más pequeños

### **Error: "Datos incompletos"**
- Verificar que todas las columnas estén llenas
- Revisar que no haya filas vacías

### **Error: "Código duplicado"**
- Verificar que los códigos sean únicos
- Revisar productos existentes en la base de datos

## 📞 Soporte

Para problemas o consultas sobre la funcionalidad de importación, revisar:
1. Logs del servidor PHP
2. Consola del navegador
3. Respuestas de la API en Network tab

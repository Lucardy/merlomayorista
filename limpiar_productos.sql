-- =====================================================
-- SCRIPT PARA LIMPIAR TABLA DE PRODUCTOS
-- =====================================================
-- Este script elimina todos los productos de la base de datos
-- para permitir una importación limpia con la nueva estructura

-- ⚠️  ADVERTENCIA: Este script eliminará TODOS los productos
-- ⚠️  Asegúrate de hacer un respaldo antes de ejecutar

-- =====================================================
-- 1. DESHABILITAR RESTRICCIONES DE CLAVE FORÁNEA
-- =====================================================
SET FOREIGN_KEY_CHECKS = 0;

-- =====================================================
-- 2. ELIMINAR TABLAS RELACIONADAS (en orden correcto)
-- =====================================================

-- Eliminar movimientos de stock (dependen de productos)
DELETE FROM movimientos_stock;

-- Eliminar stock de productos (dependen de productos)
DELETE FROM stock_productos;

-- Eliminar talles de productos (dependen de productos)
DELETE FROM producto_talles;

-- Eliminar imágenes de productos (dependen de productos)
DELETE FROM imagenes_producto;

-- =====================================================
-- 3. ELIMINAR TODOS LOS PRODUCTOS
-- =====================================================
DELETE FROM productos;

-- =====================================================
-- 4. REINICIAR AUTO_INCREMENT
-- =====================================================
-- Esto hace que los nuevos productos empiecen con ID 1
ALTER TABLE productos AUTO_INCREMENT = 1;

-- =====================================================
-- 5. HABILITAR RESTRICCIONES DE CLAVE FORÁNEA
-- =====================================================
SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- 6. VERIFICAR QUE LA TABLA ESTÉ VACÍA
-- =====================================================
SELECT 
    COUNT(*) as total_productos,
    'La tabla productos está vacía' as estado
FROM productos;

-- =====================================================
-- 7. MOSTRAR INFORMACIÓN DE LAS TABLAS RELACIONADAS
-- =====================================================
SELECT 
    'productos' as tabla,
    COUNT(*) as registros
FROM productos
UNION ALL
SELECT 
    'imagenes_producto' as tabla,
    COUNT(*) as registros
FROM imagenes_producto
UNION ALL
SELECT 
    'stock_productos' as tabla,
    COUNT(*) as registros
FROM stock_productos
UNION ALL
SELECT 
    'movimientos_stock' as tabla,
    COUNT(*) as registros
FROM movimientos_stock
UNION ALL
SELECT 
    'producto_talles' as tabla,
    COUNT(*) as registros
FROM producto_talles;

-- =====================================================
-- SCRIPT COMPLETADO
-- =====================================================
-- Ahora puedes ejecutar la importación con la nueva estructura
-- usando el endpoint: /api/endpoints/productos/import_estructura_simplificada.php

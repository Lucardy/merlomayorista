-- Script para verificar productos destacados
-- Ejecutar en phpMyAdmin

-- Ver todos los productos con su estado de destacado
SELECT 
    id,
    nombre,
    estado,
    destacado,
    created_at
FROM productos 
ORDER BY destacado DESC, nombre ASC;

-- Contar productos destacados
SELECT 
    COUNT(*) as total_productos,
    SUM(CASE WHEN destacado = 1 THEN 1 ELSE 0 END) as productos_destacados,
    SUM(CASE WHEN destacado = 0 THEN 1 ELSE 0 END) as productos_no_destacados
FROM productos;

-- Ver solo productos destacados
SELECT 
    id,
    nombre,
    estado,
    destacado,
    created_at
FROM productos 
WHERE destacado = 1 
ORDER BY nombre ASC;

-- Ver productos activos y destacados (los que deberían mostrarse)
SELECT 
    id,
    nombre,
    estado,
    destacado,
    created_at
FROM productos 
WHERE destacado = 1 AND estado = 'activo'
ORDER BY nombre ASC;

-- =====================================================
-- Script para actualizar credenciales del administrador
-- Base de datos del hosting: merlomayorista
-- =====================================================

-- Actualizar email y password del usuario admin
-- Email anterior: admin@tiendadeprueba.com
-- Email nuevo: admin@merlomayorista.com
-- Password nueva: oscar123

UPDATE usuarios 
SET 
    email = 'admin@merlomayorista.com',
    password = '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'
WHERE email = 'admin@tiendadeprueba.com';

-- Verificar que se actualizó correctamente
SELECT 
    id, 
    nombre, 
    apellido, 
    email, 
    rol_id, 
    activo,
    created_at,
    updated_at
FROM usuarios 
WHERE email = 'admin@merlomayorista.com';

-- Mostrar todos los usuarios para verificar
SELECT 
    id, 
    nombre, 
    apellido, 
    email, 
    rol_id, 
    activo
FROM usuarios 
ORDER BY id;

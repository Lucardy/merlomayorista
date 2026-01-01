-- ------------------------------------------------------------
-- 99_update_admin_password.sql
-- Actualiza la contraseña del usuario admin
-- USO: ejecutar en MySQL cambiando @NEW_PASS y @ADMIN_EMAIL
-- ------------------------------------------------------------

SET @ADMIN_EMAIL := 'admin@example.com';
SET @NEW_PASS := 'NuevaPasswordSegura123';

-- Importante: generar el hash en PHP y actualizar aquí si tu MySQL no tiene plugin de hashing.
-- Alternativa 1 (recomendada): desde PHP ejecutar un UPDATE con password_hash()
-- Alternativa 2 (rápida): pegar aquí el hash ya generado

-- Placeholder: reemplazar por hash real generado en PHP
SET @NEW_HASH := '$2y$10$0Y7r7J3J1wzG6yq8w1wB1eN9b9yq7r3vRz0fxoKNsVQb0o3s8B5yK';

UPDATE usuarios SET password = @NEW_HASH WHERE email = @ADMIN_EMAIL;



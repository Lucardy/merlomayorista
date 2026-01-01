-- ------------------------------------------------------------
-- 02_seed_core.sql
-- Datos mínimos esenciales: roles, usuario admin, categoría base
-- ------------------------------------------------------------

INSERT INTO roles (nombre) VALUES ('admin')
  ON DUPLICATE KEY UPDATE nombre = VALUES(nombre);
INSERT INTO roles (nombre) VALUES ('user')
  ON DUPLICATE KEY UPDATE nombre = VALUES(nombre);

-- Usuario admin por defecto (cambiar luego la contraseña)
-- email: admin@example.com
-- password: Admin1234 (será cambiada en 99_update_admin_password.sql)
-- Se inserta con un hash temporal para entornos de prueba.

-- Hash generado por PHP password_hash('Admin1234', PASSWORD_DEFAULT)
-- Ajustar si fuese necesario
SET @admin_email := 'admin@example.com';
SET @admin_pass_hash := '$2y$10$0Y7r7J3J1wzG6yq8w1wB1eN9b9yq7r3vRz0fxoKNsVQb0o3s8B5yK';

INSERT INTO usuarios (nombre, apellido, email, password, rol_id, activo)
SELECT 'Admin', 'Root', @admin_email, @admin_pass_hash, r.id, 1
FROM roles r WHERE r.nombre = 'admin'
ON DUPLICATE KEY UPDATE email = email;

-- Categoría base
INSERT INTO categorias (nombre, descripcion, parent_id)
VALUES ('General', 'Categoría base', NULL)
ON DUPLICATE KEY UPDATE nombre = VALUES(nombre);



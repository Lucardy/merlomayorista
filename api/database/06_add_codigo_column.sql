-- ------------------------------------------------------------
-- 06_add_codigo_column.sql
-- Agregar columna 'codigo' a la tabla productos para importación
-- ------------------------------------------------------------

-- Agregar columna código a la tabla productos
ALTER TABLE productos 
ADD COLUMN codigo VARCHAR(50) NULL AFTER id;

-- Crear índice único para el código
CREATE UNIQUE INDEX idx_productos_codigo ON productos(codigo);

-- Agregar comentario a la columna
ALTER TABLE productos 
MODIFY COLUMN codigo VARCHAR(50) NULL COMMENT 'Código único del producto para importación';

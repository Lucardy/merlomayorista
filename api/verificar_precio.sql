-- Verificar el tipo actual de la columna precio
DESCRIBE productos;

-- Si la columna precio no es DECIMAL, ejecutar esto para cambiarla:
-- ALTER TABLE productos MODIFY COLUMN precio DECIMAL(10,2);

-- Verificar algunos productos para ver cómo se están guardando los precios
SELECT codigo, nombre, precio FROM productos LIMIT 10;

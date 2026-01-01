-- ------------------------------------------------------------
-- 03_seed_demo.sql
-- Datos de ejemplo opcionales para validación visual
-- ------------------------------------------------------------

-- Banners demo (usar rutas válidas según despliegue)
INSERT INTO banners (titulo, descripcion, imagen, url, orden, activo)
VALUES
('Promociones', 'Descubrí ofertas especiales', 'uploads/banners/demo1.jpg', NULL, 0, 1),
('Novedades', 'Últimas incorporaciones', 'uploads/banners/demo2.jpg', NULL, 1, 1)
ON DUPLICATE KEY UPDATE titulo = VALUES(titulo);

-- Producto demo (categoría General asumida como id=1)
INSERT INTO productos (nombre, descripcion, precio, categoria_id, estado)
VALUES ('Producto Demo', 'Descripción de ejemplo', 1999.00, 1, 'activo')
ON DUPLICATE KEY UPDATE nombre = nombre;

-- Imagen principal demo (ajustar ruta)
INSERT INTO imagenes_producto (producto_id, nombre_archivo, ruta, es_principal, orden)
SELECT p.id, 'demo.jpg', 'uploads/productos/demo.jpg', 1, 0
FROM productos p WHERE p.nombre = 'Producto Demo'
ON DUPLICATE KEY UPDATE ruta = VALUES(ruta);



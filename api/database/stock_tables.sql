-- Tabla de tipos de stock
CREATE TABLE tipos_stock (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(50) NOT NULL UNIQUE,
    descripcion TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabla principal de stock
CREATE TABLE stock_productos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    producto_id INT NOT NULL,
    cantidad INT NOT NULL DEFAULT 0,
    stock_minimo INT DEFAULT 0,
    stock_maximo INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE,
    UNIQUE KEY unique_producto (producto_id)
);

-- Tabla de movimientos de stock (historial)
CREATE TABLE movimientos_stock (
    id INT PRIMARY KEY AUTO_INCREMENT,
    producto_id INT NOT NULL,
    tipo_movimiento ENUM('entrada', 'salida', 'ajuste') NOT NULL,
    cantidad INT NOT NULL,
    cantidad_anterior INT NOT NULL,
    cantidad_nueva INT NOT NULL,
    motivo VARCHAR(255),
    referencia VARCHAR(100), -- Número de factura, orden de compra, etc.
    usuario_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (producto_id) REFERENCES productos(id),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

-- Insertar tipos de stock básicos
INSERT INTO tipos_stock (nombre, descripcion) VALUES
('Físico', 'Stock en almacén o tienda física'),
('Reservado', 'Stock reservado para pedidos pendientes'),
('En Tránsito', 'Stock en proceso de transferencia'),
('Defectuoso', 'Stock con defectos o daños');


-- Ejemplos de uso (comentados para referencia)
/*
-- Ejemplo: Agregar stock inicial a un producto
INSERT INTO stock_productos (producto_id, cantidad, stock_minimo, stock_maximo) VALUES
(1, 100, 10, 200),
(2, 50, 5, 100),
(3, 75, 15, 150);

-- Ejemplo: Registrar un movimiento de stock
INSERT INTO movimientos_stock (
    producto_id, 
    tipo_movimiento, 
    cantidad, 
    cantidad_anterior, 
    cantidad_nueva, 
    motivo, 
    referencia
) VALUES
(1, 'entrada', 50, 100, 150, 'Compra a proveedor', 'OC-001'),
(1, 'salida', 20, 150, 130, 'Venta a cliente', 'FAC-001');

-- Consultas útiles (comentadas para referencia)
-- Ver stock de todos los productos
SELECT 
    p.nombre as producto,
    sp.cantidad as stock_actual,
    sp.stock_minimo,
    sp.stock_maximo
FROM productos p
JOIN stock_productos sp ON p.id = sp.producto_id;

-- Ver productos con stock bajo
SELECT 
    p.nombre as producto,
    sp.cantidad,
    sp.stock_minimo
FROM stock_productos sp
JOIN productos p ON sp.producto_id = p.id
WHERE sp.cantidad <= sp.stock_minimo;

-- Ver historial de movimientos de un producto
SELECT 
    p.nombre as producto,
    m.tipo_movimiento,
    m.cantidad,
    m.cantidad_anterior,
    m.cantidad_nueva,
    m.motivo,
    m.created_at
FROM movimientos_stock m
JOIN productos p ON m.producto_id = p.id
WHERE m.producto_id = 1
ORDER BY m.created_at DESC;
*/ 
-- Tabla de tipos de talles
CREATE TABLE tipos_talle (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(50) NOT NULL UNIQUE,
    descripcion TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabla de talles
CREATE TABLE talles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    tipo_talle_id INT NOT NULL,
    nombre VARCHAR(50) NOT NULL,
    orden INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (tipo_talle_id) REFERENCES tipos_talle(id),
    UNIQUE KEY unique_talle_por_tipo (tipo_talle_id, nombre)
);

-- Tabla de relación producto-talle
CREATE TABLE producto_talles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    producto_id INT NOT NULL,
    talle_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE,
    FOREIGN KEY (talle_id) REFERENCES talles(id),
    UNIQUE KEY unique_producto_talle (producto_id, talle_id)
);

-- Insertar algunos tipos de talles comunes
INSERT INTO tipos_talle (nombre, descripcion) VALUES
('Ropa', 'Talles para prendas de vestir'),
('Calzado', 'Talles para zapatos y zapatillas'),
('Gorras', 'Talles para gorras y sombreros');

-- Insertar talles de ropa
INSERT INTO talles (tipo_talle_id, nombre, orden) VALUES
(1, 'XS', 1),
(1, 'S', 2),
(1, 'M', 3),
(1, 'L', 4),
(1, 'XL', 5),
(1, 'XXL', 6);

-- Insertar talles de calzado
INSERT INTO talles (tipo_talle_id, nombre, orden) VALUES
(2, '35', 1),
(2, '36', 2),
(2, '37', 3),
(2, '38', 4),
(2, '39', 5),
(2, '40', 6),
(2, '41', 7),
(2, '42', 8),
(2, '43', 9),
(2, '44', 10),
(2, '45', 11);

-- Insertar talles de gorras
INSERT INTO talles (tipo_talle_id, nombre, orden) VALUES
(3, 'S/M', 1),
(3, 'L/XL', 2);

-- Ejemplos de uso (comentados para referencia)
/*
-- Ejemplo: Agregar talles a un producto de ropa
INSERT INTO producto_talles (producto_id, talle_id) VALUES
(1, 1), -- XS
(1, 2), -- S
(1, 3), -- M
(1, 4), -- L
(1, 5); -- XL

-- Ejemplo: Agregar talles a un producto de calzado
INSERT INTO producto_talles (producto_id, talle_id) VALUES
(2, 7),  -- 37
(2, 8),  -- 38
(2, 9),  -- 39
(2, 10), -- 40
(2, 11); -- 41

-- Consultas útiles (comentadas para referencia)
-- Ver todos los talles disponibles para un producto
SELECT t.nombre as talle
FROM producto_talles pt
JOIN talles t ON pt.talle_id = t.id
JOIN tipos_talle tt ON t.tipo_talle_id = tt.id
WHERE pt.producto_id = 1;

-- Ver productos que tienen talles
SELECT p.nombre, tt.nombre as tipo_talle
FROM productos p
JOIN producto_talles pt ON p.id = pt.producto_id
JOIN talles t ON pt.talle_id = t.id
JOIN tipos_talle tt ON t.tipo_talle_id = tt.id
GROUP BY p.id;
*/ 
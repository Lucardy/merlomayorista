-- Insertar categorías de prueba
INSERT INTO categorias (nombre, descripcion) VALUES
('Computadoras', 'Equipos de escritorio y notebooks'),
('Periféricos', 'Teclados, mouse, auriculares y otros accesorios'),
('Componentes', 'Partes y piezas para computadoras'),
('Redes', 'Equipos de red y conectividad'),
('Almacenamiento', 'Discos duros, SSDs y unidades externas');

-- Insertar productos de prueba
INSERT INTO productos (categoria_id, nombre, descripcion, precio, imagen, estado) VALUES
-- Computadoras
(1, 'Notebook HP 15"', 'Notebook HP 15" con procesador Intel Core i5, 8GB RAM, 256GB SSD', 450000, NULL, 'activo'),
(1, 'PC Gamer Armada', 'PC Gamer con Ryzen 5, 16GB RAM, RTX 3060, 1TB SSD', 850000, NULL, 'activo'),
(1, 'All in One Lenovo', 'Computadora todo en uno Lenovo 24" con Intel Core i3', 350000, NULL, 'activo'),

-- Periféricos
(2, 'Teclado Mecánico Redragon', 'Teclado mecánico RGB Redragon K552', 45000, NULL, 'activo'),
(2, 'Mouse Logitech G502', 'Mouse gaming Logitech G502 HERO', 35000, NULL, 'activo'),
(2, 'Auriculares HyperX Cloud II', 'Auriculares gaming con sonido envolvente 7.1', 55000, NULL, 'activo'),

-- Componentes
(3, 'Procesador Intel i5 12400F', 'Procesador Intel Core i5 12400F 6 núcleos', 120000, NULL, 'activo'),
(3, 'Placa de Video RTX 3060', 'NVIDIA GeForce RTX 3060 12GB GDDR6', 250000, NULL, 'activo'),
(3, 'Memoria RAM 16GB DDR4', 'Kit 2x8GB DDR4 3200MHz', 45000, NULL, 'activo'),

-- Redes
(4, 'Router TP-Link Archer', 'Router WiFi 6 TP-Link Archer AX50', 65000, NULL, 'activo'),
(4, 'Switch 24 Puertos', 'Switch Gigabit 24 puertos', 85000, NULL, 'activo'),
(4, 'Placa de Red PCIe', 'Placa de red WiFi 6 PCIe', 25000, NULL, 'activo'),

-- Almacenamiento
(5, 'SSD Samsung 1TB', 'Disco SSD Samsung 1TB 870 EVO', 85000, NULL, 'activo'),
(5, 'Disco Duro 2TB', 'Disco duro Seagate 2TB 7200RPM', 45000, NULL, 'activo'),
(5, 'SSD NVMe 500GB', 'SSD NVMe WD Black 500GB', 65000, NULL, 'activo'); 
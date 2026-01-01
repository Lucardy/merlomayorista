-- Tabla de roles
CREATE TABLE IF NOT EXISTS roles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(50) NOT NULL UNIQUE,
    descripcion TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabla de usuarios
CREATE TABLE IF NOT EXISTS usuarios (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    rol_id INT NOT NULL,
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (rol_id) REFERENCES roles(id)
);

-- Datos de prueba para roles
INSERT INTO roles (nombre, descripcion) VALUES
('admin', 'Administrador del sistema con acceso total'),
('vendedor', 'Vendedor con acceso a gestión de productos y ventas'),
('cliente', 'Cliente con acceso a compras y su perfil');

-- Datos de prueba para usuarios (password: 'password123' hasheado con password_hash)
INSERT INTO usuarios (nombre, apellido, email, password, rol_id) VALUES
('Admin', 'Sistema', 'admin@tiendadeprueba.com', '$2y$10$6cstSxY9hkGNVZGNp8GJrOrnUTWtIukAel4xhJdpxC9EEamS/xiGG', 1),
('Juan', 'Vendedor', 'vendedor@tiendadeprueba.com', '$2y$10$6cstSxY9hkGNVZGNp8GJrOrnUTWtIukAel4xhJdpxC9EEamS/xiGG', 2),
('Maria', 'Cliente', 'cliente@tiendadeprueba.com', '$2y$10$6cstSxY9hkGNVZGNp8GJrOrnUTWtIukAel4xhJdpxC9EEamS/xiGG', 3); 
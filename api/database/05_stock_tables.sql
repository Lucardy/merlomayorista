-- ------------------------------------------------------------
-- 05_stock_tables.sql (opcional)
-- Tablas para gestión de stock y movimientos
-- ------------------------------------------------------------

-- Stock por producto
CREATE TABLE IF NOT EXISTS stock_productos (
  id INT PRIMARY KEY AUTO_INCREMENT,
  producto_id INT NOT NULL,
  cantidad INT NOT NULL DEFAULT 0,
  stock_minimo INT NULL,
  stock_maximo INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_stock_producto FOREIGN KEY (producto_id) REFERENCES productos(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE INDEX idx_stock_producto ON stock_productos(producto_id);

-- Movimientos de stock
CREATE TABLE IF NOT EXISTS movimientos_stock (
  id INT PRIMARY KEY AUTO_INCREMENT,
  producto_id INT NOT NULL,
  tipo_movimiento ENUM('entrada','salida','ajuste') NOT NULL,
  cantidad INT NOT NULL,
  cantidad_anterior INT NULL,
  cantidad_nueva INT NULL,
  motivo VARCHAR(255) NULL,
  referencia VARCHAR(100) NULL,
  usuario_id INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_mov_producto FOREIGN KEY (producto_id) REFERENCES productos(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_mov_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE INDEX idx_mov_producto ON movimientos_stock(producto_id);



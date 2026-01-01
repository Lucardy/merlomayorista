-- Actualizar la contraseña del usuario admin
UPDATE usuarios 
SET password = '$2y$10$6cstSxY9hkGNVZGNp8GJrOrnUTWtIukAel4xhJdpxC9EEamS/xiGG'
WHERE email = 'admin@multitecno.com'; 
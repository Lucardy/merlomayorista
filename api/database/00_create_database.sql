-- Script para crear la base de datos merlomayorista
-- Ejecutar este script PRIMERO antes de los demás

-- Crear la base de datos si no existe
CREATE DATABASE IF NOT EXISTS merlomayorista 
DEFAULT CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

-- Usar la base de datos
USE merlomayorista;

-- Verificar que la base de datos se creó correctamente
SELECT DATABASE() as 'Base de datos actual';

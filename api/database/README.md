# Base de datos: instalación rápida

Archivos en orden recomendado:

1. 01_schema.sql
   - Crea tablas: roles, usuarios, categorias (con parent_id), productos, imagenes_producto, banners, tipos_talle, talles, producto_talles.
   - Incluye índices y claves foráneas.

2. 02_seed_core.sql
   - Inserta roles básicos y un usuario admin por defecto:
     - email: admin@example.com
     - password: Admin1234 (hash placeholder). Cambiá luego con 99_update_admin_password.sql.
   - Agrega categoría base "General".

3. 03_seed_demo.sql (opcional)
   - Inserta banners y un producto con imagen para validar la UI.

4. 05_stock_tables.sql (opcional)
   - Crea tablas de stock y movimientos. Úsalo si necesitás gestión de stock.

5. 99_update_admin_password.sql
   - Actualizá el hash de la password del admin. Recomendado generar el hash con `password_hash()` en PHP y pegarlo en el script.

Notas:
- Motor: MySQL 8.0+ (funciona en 5.7 con mínimos ajustes).
- Charset/Collation: utf8mb4_unicode_ci.
- Ajustá el nombre de la base si usás `CREATE DATABASE` (comentado en 01_schema.sql).
- Subí imágenes a `api/uploads/` según rutas devueltas por el backend.



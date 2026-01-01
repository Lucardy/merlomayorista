<?php
// Constantes para nombres de tablas
define('TABLE_PRODUCTOS', 'productos');
define('TABLE_CATEGORIAS', 'categorias');
define('TABLE_IMAGENES_PRODUCTO', 'imagenes_producto');
define('TABLE_STOCK_PRODUCTOS', 'stock_productos');
define('TABLE_MOVIMIENTOS_STOCK', 'movimientos_stock');
define('TABLE_TALLES', 'talles');
define('TABLE_TIPOS_TALLE', 'tipos_talle');
define('TABLE_PRODUCTO_TALLES', 'producto_talles');
define('TABLE_USUARIOS', 'usuarios');
define('TABLE_ROLES', 'roles');
define('TABLE_BANNERS', 'banners');

// Constantes para campos de productos
define('PRODUCTO_ID', 'id');
define('PRODUCTO_CODIGO', 'codigo');
define('PRODUCTO_NOMBRE', 'nombre');
define('PRODUCTO_DESCRIPCION', 'descripcion');
define('PRODUCTO_PRECIO', 'precio');
define('PRODUCTO_PRECIO_OFERTA', 'precio_oferta');
define('PRODUCTO_PRECIO_TRANSFERENCIA', 'precio_transferencia');
define('PRODUCTO_CATEGORIA_ID', 'categoria_id');
define('PRODUCTO_ESTADO', 'estado');
define('PRODUCTO_IMAGEN', 'imagen');
define('PRODUCTO_ADICIONAL', 'adicional');
define('PRODUCTO_CREATED_AT', 'created_at');
define('PRODUCTO_UPDATED_AT', 'updated_at');

// Constantes para campos de imágenes
define('IMAGEN_ID', 'id');
define('IMAGEN_PRODUCTO_ID', 'producto_id');
define('IMAGEN_NOMBRE_ARCHIVO', 'nombre_archivo');
define('IMAGEN_RUTA', 'ruta');
define('IMAGEN_ES_PRINCIPAL', 'es_principal');
define('IMAGEN_ORDEN', 'orden');
define('IMAGEN_CREATED_AT', 'created_at');
define('IMAGEN_UPDATED_AT', 'updated_at');

// Constantes para campos de stock
define('STOCK_ID', 'id');
define('STOCK_PRODUCTO_ID', 'producto_id');
define('STOCK_CANTIDAD', 'cantidad');
define('STOCK_MINIMO', 'stock_minimo');
define('STOCK_MAXIMO', 'stock_maximo');
define('STOCK_CREATED_AT', 'created_at');
define('STOCK_UPDATED_AT', 'updated_at');

// Constantes para campos de movimientos de stock
define('MOVIMIENTO_ID', 'id');
define('MOVIMIENTO_PRODUCTO_ID', 'producto_id');
define('MOVIMIENTO_TIPO', 'tipo_movimiento');
define('MOVIMIENTO_CANTIDAD', 'cantidad');
define('MOVIMIENTO_CANTIDAD_ANTERIOR', 'cantidad_anterior');
define('MOVIMIENTO_CANTIDAD_NUEVA', 'cantidad_nueva');
define('MOVIMIENTO_MOTIVO', 'motivo');
define('MOVIMIENTO_REFERENCIA', 'referencia');
define('MOVIMIENTO_USUARIO_ID', 'usuario_id');
define('MOVIMIENTO_CREATED_AT', 'created_at');

// Constantes para campos de talles
define('TALLE_ID', 'id');
define('TALLE_TIPO_ID', 'tipo_talle_id');
define('TALLE_NOMBRE', 'nombre');
define('TALLE_ORDEN', 'orden');
define('TALLE_CREATED_AT', 'created_at');
define('TALLE_UPDATED_AT', 'updated_at');

// Constantes para estados
define('ESTADO_ACTIVO', 'activo');
define('ESTADO_INACTIVO', 'inactivo');

// Constantes para tipos de movimiento de stock
define('MOVIMIENTO_ENTRADA', 'entrada');
define('MOVIMIENTO_SALIDA', 'salida');
define('MOVIMIENTO_AJUSTE', 'ajuste'); 

// Constantes para campos de banners
if (!defined('BANNER_ID')) define('BANNER_ID', 'id');
if (!defined('BANNER_TITULO')) define('BANNER_TITULO', 'titulo');
if (!defined('BANNER_DESCRIPCION')) define('BANNER_DESCRIPCION', 'descripcion');
if (!defined('BANNER_IMAGEN')) define('BANNER_IMAGEN', 'imagen');
if (!defined('BANNER_URL')) define('BANNER_URL', 'url');
if (!defined('BANNER_ORDEN')) define('BANNER_ORDEN', 'orden');
if (!defined('BANNER_ACTIVO')) define('BANNER_ACTIVO', 'activo');
if (!defined('BANNER_CREATED_AT')) define('BANNER_CREATED_AT', 'created_at');
if (!defined('BANNER_UPDATED_AT')) define('BANNER_UPDATED_AT', 'updated_at');

// Constantes para campos de categorías
if (!defined('CATEGORIA_ID')) define('CATEGORIA_ID', 'id');
if (!defined('CATEGORIA_NOMBRE')) define('CATEGORIA_NOMBRE', 'nombre');
if (!defined('CATEGORIA_DESCRIPCION')) define('CATEGORIA_DESCRIPCION', 'descripcion');
if (!defined('CATEGORIA_PARENT_ID')) define('CATEGORIA_PARENT_ID', 'parent_id');
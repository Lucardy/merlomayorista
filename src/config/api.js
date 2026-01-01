// Configuración de la API
export const API_CONFIG = {
    // URL base de la API
    BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost/merlomayorista/api',
    
    // Endpoints de autenticación
    AUTH: {
        LOGIN: '/endpoints/auth/login.php',
        LOGOUT: '/endpoints/auth/logout.php',
        REGISTER: '/endpoints/auth/register.php',
        VALIDATE: '/endpoints/auth/validate.php',
        CHECK: '/endpoints/auth/check.php'
    },
    
    // Endpoints de productos
    PRODUCTOS: {
        LISTAR: '/endpoints/productos/read.php',
        CREAR: '/endpoints/productos/create.php',
        ACTUALIZAR: '/endpoints/productos/update.php',
        ELIMINAR: '/endpoints/productos/delete.php',
        UPLOAD_IMAGE: '/endpoints/productos/upload_image.php'
    },
    
    // Endpoints de categorías
    CATEGORIAS: {
        LISTAR: '/endpoints/categorias/read.php',
        CREAR: '/endpoints/categorias/create.php',
        ACTUALIZAR: '/endpoints/categorias/update.php',
        ELIMINAR: '/endpoints/categorias/delete.php'
    },
    
    // Endpoints de stock
    STOCK: {
        LISTAR: '/endpoints/stock/listar.php',
        ACTUALIZAR: '/endpoints/stock/actualizar.php',
        MOVIMIENTO: '/endpoints/stock/movimiento.php',
        HISTORIAL: '/endpoints/stock/historial.php'
    },
    
    // Endpoints de talles
    TALLES: {
        LISTAR: '/endpoints/talles/listar.php',
        CREAR: '/endpoints/talles/crear.php',
        ACTUALIZAR: '/endpoints/talles/actualizar.php',
        ELIMINAR: '/endpoints/talles/eliminar.php',
        TIPOS: '/endpoints/talles/tipos.php',
        PRODUCTO: '/endpoints/talles/producto.php'
    },
    // Endpoints de banners
    BANNERS: {
        LISTAR: '/endpoints/banners/read.php',
        CREAR: '/endpoints/banners/create.php',
        ACTUALIZAR: '/endpoints/banners/update.php',
        ELIMINAR: '/endpoints/banners/delete.php',
        UPLOAD: '/endpoints/banners/upload_image.php'
    }
};

// Función para construir URLs completas
export const buildApiUrl = (endpoint) => {
    return `${API_CONFIG.BASE_URL}${endpoint}`;
};

// Función para obtener URLs específicas
export const getApiUrl = (category, endpoint) => {
    if (API_CONFIG[category] && API_CONFIG[category][endpoint]) {
        return buildApiUrl(API_CONFIG[category][endpoint]);
    }
    throw new Error(`Endpoint no encontrado: ${category}.${endpoint}`);
};

// Función para construir URLs de imágenes
export const buildImageUrl = (ruta) => {
    if (!ruta) return '/placeholder-image.jpg';
    
    // Si la ruta ya es una URL completa, devolverla tal como está
    if (ruta.startsWith('http://') || ruta.startsWith('https://')) {
        return ruta;
    }
    
    // Asegurar que la ruta esté correctamente codificada para el servidor web
    let rutaCodificada = ruta;
    try {
        // Primero decodificar para obtener la ruta original
        let rutaDecodificada = decodeURIComponent(ruta);
        // Luego codificar correctamente para el servidor web
        rutaCodificada = encodeURI(rutaDecodificada);
    } catch (e) {
        // Si falla la decodificación, codificar directamente
        try {
            rutaCodificada = encodeURI(ruta);
        } catch (e2) {
            console.warn('No se pudo codificar la ruta:', ruta);
            rutaCodificada = ruta;
        }
    }
    
    // Si la ruta ya incluye 'uploads/' o 'imagenes_productos/', construir la URL completa
    if (rutaCodificada.startsWith('uploads/') || rutaCodificada.startsWith('imagenes_productos/')) {
        return `${API_CONFIG.BASE_URL}/${rutaCodificada}`;
    }
    
    // Si no, asumir que es solo el nombre del archivo y va a uploads/
    return `${API_CONFIG.BASE_URL}/uploads/${rutaCodificada}`;
};

// Función para construir URLs de imágenes de productos
export const buildProductImageUrl = (ruta) => {
    return buildImageUrl(ruta);
};

// Función para construir URLs de banners
export const buildBannerImageUrl = (ruta) => {
    return buildImageUrl(ruta);
};

// Exportar configuración completa
export default API_CONFIG; 
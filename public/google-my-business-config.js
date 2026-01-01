// Google My Business Configuration for MERLO Mayorista
window.dataLayer = window.dataLayer || [];

// Configuración de Google My Business
const merloMayoristaConfig = {
    business_name: 'MERLO Mayorista',
    business_type: 'mayorista',
    business_category: 'Distribuidora Mayorista',
    business_location: {
        address: 'Merlo, San Luis, Argentina',
        city: 'Merlo',
        state: 'San Luis',
        country: 'Argentina',
        postal_code: '5881',
        coordinates: {
            latitude: -32.3429,
            longitude: -65.0139
        }
    },
    contact_info: {
        phone: '+54-11-1234-5678',
        whatsapp: '+54-11-1234-5678',
        email: 'info@merlomayorista.com',
        website: 'https://merlomayorista.com'
    },
    business_hours: {
        monday: '08:00-18:00',
        tuesday: '08:00-18:00',
        wednesday: '08:00-18:00',
        thursday: '08:00-18:00',
        friday: '08:00-18:00',
        saturday: '08:00-12:00',
        sunday: 'Cerrado'
    },
    services: [
        'Distribución Mayorista',
        'Repartos a Domicilio',
        'Venta de Productos',
        'Atención Personalizada',
        'Catálogo Online'
    ],
    products: [
        'Bebidas',
        'Alimentos',
        'Productos de Limpieza',
        'Productos de Higiene',
        'Promociones Especiales'
    ],
    delivery_areas: [
        'Merlo Centro',
        'Concarán',
        'La Ramada',
        'Las Chacras',
        'Cortaderas',
        'Santa Rosa del Conlara',
        'Tilisarao',
        'La Paz',
        'Papagayos',
        'Villa Larca',
        'Los Molles',
        'Carpintería'
    ],
    payment_methods: [
        'Efectivo',
        'Transferencia Bancaria',
        'Tarjeta de Débito',
        'Tarjeta de Crédito'
    ],
    social_media: {
        facebook: 'https://www.facebook.com/merlomayorista',
        instagram: 'https://www.instagram.com/merlomayorista',
        whatsapp: 'https://wa.me/5491112345678'
    }
};

// Eventos para Google My Business
function trackGMBView() {
    if (window.gtag) {
        gtag('event', 'gmb_view', {
            business_name: merloMayoristaConfig.business_name,
            business_type: merloMayoristaConfig.business_type,
            location: 'merlo_san_luis'
        });
    }
}

function trackGMBContact(method) {
    if (window.gtag) {
        gtag('event', 'gmb_contact', {
            business_name: merloMayoristaConfig.business_name,
            contact_method: method,
            business_type: merloMayoristaConfig.business_type,
            location: 'merlo_san_luis'
        });
    }
}

function trackGMBDirection() {
    if (window.gtag) {
        gtag('event', 'gmb_direction', {
            business_name: merloMayoristaConfig.business_name,
            business_type: merloMayoristaConfig.business_type,
            location: 'merlo_san_luis'
        });
    }
}

function trackGMBWebsite() {
    if (window.gtag) {
        gtag('event', 'gmb_website', {
            business_name: merloMayoristaConfig.business_name,
            business_type: merloMayoristaConfig.business_type,
            location: 'merlo_san_luis'
        });
    }
}

function trackGMBPhone() {
    if (window.gtag) {
        gtag('event', 'gmb_phone', {
            business_name: merloMayoristaConfig.business_name,
            business_type: merloMayoristaConfig.business_type,
            location: 'merlo_san_luis'
        });
    }
}

// Exportar configuración y funciones
window.MerloGMB = {
    config: merloMayoristaConfig,
    trackGMBView,
    trackGMBContact,
    trackGMBDirection,
    trackGMBWebsite,
    trackGMBPhone
};

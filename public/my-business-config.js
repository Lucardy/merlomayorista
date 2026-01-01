// Google My Business Configuration for MERLO Mayorista
window.dataLayer = window.dataLayer || [];

// Configuración de Google My Business
const myBusinessConfig = {
    business_name: 'MERLO Mayorista',
    business_type: 'mayorista',
    business_category: 'Distribuidora Mayorista',
    business_description: 'Tu distribuidora de confianza en Merlo, San Luis. Productos de calidad al mejor precio mayorista. Repartos a domicilio y atención personalizada.',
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
        monday: {
            open: '08:00',
            close: '18:00',
            closed: false
        },
        tuesday: {
            open: '08:00',
            close: '18:00',
            closed: false
        },
        wednesday: {
            open: '08:00',
            close: '18:00',
            closed: false
        },
        thursday: {
            open: '08:00',
            close: '18:00',
            closed: false
        },
        friday: {
            open: '08:00',
            close: '18:00',
            closed: false
        },
        saturday: {
            open: '08:00',
            close: '12:00',
            closed: false
        },
        sunday: {
            open: null,
            close: null,
            closed: true
        }
    },
    services: [
        {
            name: 'Distribución Mayorista',
            description: 'Venta de productos al por mayor para comerciantes y distribuidores'
        },
        {
            name: 'Repartos a Domicilio',
            description: 'Entrega de productos a domicilio en Merlo y alrededores'
        },
        {
            name: 'Venta de Productos',
            description: 'Amplio catálogo de bebidas, alimentos y productos de limpieza'
        },
        {
            name: 'Atención Personalizada',
            description: 'Asesoramiento especializado para cada cliente'
        },
        {
            name: 'Catálogo Online',
            description: 'Catálogo digital con precios actualizados'
        }
    ],
    products: [
        {
            name: 'Bebidas',
            description: 'Gaseosas, aguas, jugos, cervezas y más',
            category: 'Bebidas'
        },
        {
            name: 'Alimentos',
            description: 'Productos alimenticios de primera calidad',
            category: 'Alimentos'
        },
        {
            name: 'Productos de Limpieza',
            description: 'Artículos de limpieza para el hogar y comercios',
            category: 'Limpieza'
        },
        {
            name: 'Productos de Higiene',
            description: 'Artículos de higiene personal',
            category: 'Higiene'
        },
        {
            name: 'Promociones Especiales',
            description: 'Ofertas y descuentos especiales',
            category: 'Promociones'
        }
    ],
    delivery_areas: [
        {
            name: 'Merlo Centro',
            description: 'Zona céntrica de Merlo'
        },
        {
            name: 'Concarán',
            description: 'Ciudad de Concarán'
        },
        {
            name: 'La Ramada',
            description: 'Localidad de La Ramada'
        },
        {
            name: 'Las Chacras',
            description: 'Zona de Las Chacras'
        },
        {
            name: 'Cortaderas',
            description: 'Localidad de Cortaderas'
        },
        {
            name: 'Santa Rosa del Conlara',
            description: 'Ciudad de Santa Rosa del Conlara'
        },
        {
            name: 'Tilisarao',
            description: 'Localidad de Tilisarao'
        },
        {
            name: 'La Paz',
            description: 'Localidad de La Paz'
        },
        {
            name: 'Papagayos',
            description: 'Localidad de Papagayos'
        },
        {
            name: 'Villa Larca',
            description: 'Localidad de Villa Larca'
        },
        {
            name: 'Los Molles',
            description: 'Localidad de Los Molles'
        },
        {
            name: 'Carpintería',
            description: 'Localidad de Carpintería'
        }
    ],
    payment_methods: [
        {
            name: 'Efectivo',
            description: 'Pago en efectivo al momento de la entrega'
        },
        {
            name: 'Transferencia Bancaria',
            description: 'Transferencia bancaria previa a la entrega'
        },
        {
            name: 'Tarjeta de Débito',
            description: 'Pago con tarjeta de débito'
        },
        {
            name: 'Tarjeta de Crédito',
            description: 'Pago con tarjeta de crédito'
        }
    ],
    social_media: {
        facebook: {
            url: 'https://www.facebook.com/merlomayorista',
            name: 'MERLO Mayorista Facebook'
        },
        instagram: {
            url: 'https://www.instagram.com/merlomayorista',
            name: 'MERLO Mayorista Instagram'
        },
        whatsapp: {
            url: 'https://wa.me/5491112345678',
            name: 'MERLO Mayorista WhatsApp'
        }
    },
    photos: {
        logo: '/logo-merlo.png',
        cover: '/portada2.jpeg',
        products: [
            '/productos/bebidas.jpg',
            '/productos/alimentos.jpg',
            '/productos/limpieza.jpg'
        ],
        business: [
            '/negocio/local.jpg',
            '/negocio/almacen.jpg',
            '/negocio/reparto.jpg'
        ]
    },
    reviews: {
        enabled: true,
        response_template: 'Gracias por tu comentario. En MERLO Mayorista nos esforzamos por brindar el mejor servicio.',
        keywords: [
            'mayorista',
            'distribuidora',
            'repartos',
            'calidad',
            'precio',
            'atención'
        ]
    }
};

// Función para trackear eventos de Google My Business
function trackGMBEvent(eventType, data) {
    if (window.gtag) {
        gtag('event', 'gmb_event', {
            event_type: eventType,
            business_name: myBusinessConfig.business_name,
            business_type: myBusinessConfig.business_type,
            location: 'merlo_san_luis',
            ...data
        });
    }
}

// Función para trackear vista del perfil
function trackGMBProfileView() {
    trackGMBEvent('profile_view', {
        source: 'google_my_business'
    });
}

// Función para trackear clic en dirección
function trackGMBDirectionClick() {
    trackGMBEvent('direction_click', {
        action: 'get_directions',
        destination: myBusinessConfig.business_location.address
    });
}

// Función para trackear clic en teléfono
function trackGMBPhoneClick() {
    trackGMBEvent('phone_click', {
        action: 'call',
        phone_number: myBusinessConfig.contact_info.phone
    });
}

// Función para trackear clic en sitio web
function trackGMBWebsiteClick() {
    trackGMBEvent('website_click', {
        action: 'visit_website',
        website: myBusinessConfig.contact_info.website
    });
}

// Función para trackear clic en WhatsApp
function trackGMBWhatsAppClick() {
    trackGMBEvent('whatsapp_click', {
        action: 'whatsapp_contact',
        phone_number: myBusinessConfig.contact_info.whatsapp
    });
}

// Función para trackear vista de horarios
function trackGMBHoursView() {
    trackGMBEvent('hours_view', {
        action: 'view_business_hours'
    });
}

// Función para trackear vista de fotos
function trackGMBPhotosView() {
    trackGMBEvent('photos_view', {
        action: 'view_business_photos'
    });
}

// Función para trackear vista de reseñas
function trackGMBReviewsView() {
    trackGMBEvent('reviews_view', {
        action: 'view_business_reviews'
    });
}

// Función para trackear nueva reseña
function trackGMBNewReview(rating, reviewText) {
    trackGMBEvent('new_review', {
        action: 'customer_review',
        rating: rating,
        review_length: reviewText ? reviewText.length : 0
    });
}

// Función para trackear respuesta a reseña
function trackGMBReviewResponse(reviewId) {
    trackGMBEvent('review_response', {
        action: 'business_response',
        review_id: reviewId
    });
}

// Función para trackear vista de productos
function trackGMBProductsView() {
    trackGMBEvent('products_view', {
        action: 'view_products'
    });
}

// Función para trackear vista de servicios
function trackGMBServicesView() {
    trackGMBEvent('services_view', {
        action: 'view_services'
    });
}

// Exportar configuración y funciones
window.MerloMyBusiness = {
    config: myBusinessConfig,
    trackGMBEvent,
    trackGMBProfileView,
    trackGMBDirectionClick,
    trackGMBPhoneClick,
    trackGMBWebsiteClick,
    trackGMBWhatsAppClick,
    trackGMBHoursView,
    trackGMBPhotosView,
    trackGMBReviewsView,
    trackGMBNewReview,
    trackGMBReviewResponse,
    trackGMBProductsView,
    trackGMBServicesView
};

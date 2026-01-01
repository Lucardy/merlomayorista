// Google Ads Configuration for MERLO Mayorista
window.dataLayer = window.dataLayer || [];

// Configuración de Google Ads
const googleAdsConfig = {
    conversion_id: 'AW-XXXXXXXXXX', // Reemplazar con tu Conversion ID
    conversion_label: 'XXXXXXXXXX', // Reemplazar con tu Conversion Label
    business_name: 'MERLO Mayorista',
    business_type: 'mayorista',
    business_location: {
        country: 'AR',
        region: 'D', // San Luis
        city: 'Merlo'
    },
    campaign_config: {
        keywords: [
            'merlo mayorista',
            'distribuidora merlo',
            'mayorista san luis',
            'productos mayorista merlo',
            'repartos merlo',
            'distribuidora san luis',
            'mayorista argentina',
            'bebidas mayorista',
            'alimentos mayorista',
            'limpieza mayorista',
            'productos mayorista',
            'distribuidora mayorista',
            'mayorista online',
            'catálogo mayorista',
            'precios mayorista'
        ],
        negative_keywords: [
            'minorista',
            'retail',
            'consumidor final',
            'venta al por menor',
            'supermercado',
            'kiosco',
            'tienda',
            'comercio minorista'
        ],
        ad_groups: [
            {
                name: 'Mayorista Merlo',
                keywords: ['merlo mayorista', 'distribuidora merlo'],
                ads: [
                    {
                        headline1: 'MERLO Mayorista',
                        headline2: 'Distribuidora de Confianza',
                        headline3: 'Productos de Calidad',
                        description1: 'Tu distribuidora mayorista en Merlo, San Luis. Productos de calidad al mejor precio.',
                        description2: 'Repartos a domicilio. Atención personalizada. ¡Consultá nuestro catálogo!'
                    }
                ]
            },
            {
                name: 'Productos Mayorista',
                keywords: ['productos mayorista', 'mayorista san luis'],
                ads: [
                    {
                        headline1: 'Productos Mayorista',
                        headline2: 'MERLO Mayorista',
                        headline3: 'Precios Inigualables',
                        description1: 'Bebidas, alimentos, limpieza y más. Precios mayoristas en Merlo, San Luis.',
                        description2: 'Catálogo completo online. Repartos rápidos. ¡Hacé tu pedido ahora!'
                    }
                ]
            },
            {
                name: 'Repartos Merlo',
                keywords: ['repartos merlo', 'entrega domicilio'],
                ads: [
                    {
                        headline1: 'Repartos en Merlo',
                        headline2: 'MERLO Mayorista',
                        headline3: 'Entrega a Domicilio',
                        description1: 'Repartos en Merlo y toda la zona. Productos mayoristas con entrega a domicilio.',
                        description2: 'Horarios flexibles. Atención personalizada. ¡Consultá nuestras zonas de reparto!'
                    }
                ]
            },
            {
                name: 'Bebidas Mayorista',
                keywords: ['bebidas mayorista', 'gaseosas mayorista'],
                ads: [
                    {
                        headline1: 'Bebidas Mayorista',
                        headline2: 'MERLO Mayorista',
                        headline3: 'Mejores Precios',
                        description1: 'Gaseosas, aguas, jugos y más. Precios mayoristas en Merlo, San Luis.',
                        description2: 'Marcas reconocidas. Repartos rápidos. ¡Consultá precios!'
                    }
                ]
            },
            {
                name: 'Alimentos Mayorista',
                keywords: ['alimentos mayorista', 'comida mayorista'],
                ads: [
                    {
                        headline1: 'Alimentos Mayorista',
                        headline2: 'MERLO Mayorista',
                        headline3: 'Calidad Garantizada',
                        description1: 'Productos alimenticios de primera calidad. Precios mayoristas en Merlo.',
                        description2: 'Variedad de productos. Repartos a domicilio. ¡Hacé tu pedido!'
                    }
                ]
            }
        ]
    },
    conversion_actions: {
        website_visit: {
            name: 'Visita al Sitio Web',
            value: 1,
            currency: 'ARS'
        },
        contact_form: {
            name: 'Envío de Formulario de Contacto',
            value: 10,
            currency: 'ARS'
        },
        whatsapp_contact: {
            name: 'Contacto por WhatsApp',
            value: 15,
            currency: 'ARS'
        },
        phone_call: {
            name: 'Llamada Telefónica',
            value: 20,
            currency: 'ARS'
        },
        product_view: {
            name: 'Visualización de Producto',
            value: 5,
            currency: 'ARS'
        },
        add_to_cart: {
            name: 'Agregar al Carrito',
            value: 25,
            currency: 'ARS'
        },
        purchase: {
            name: 'Compra',
            value: 100,
            currency: 'ARS'
        },
        catalog_view: {
            name: 'Visualización de Catálogo',
            value: 3,
            currency: 'ARS'
        },
        repartos_section: {
            name: 'Visualización de Repartos',
            value: 8,
            currency: 'ARS'
        }
    },
    audience_targeting: {
        locations: [
            'Merlo, San Luis, Argentina',
            'Concarán, San Luis, Argentina',
            'La Ramada, San Luis, Argentina',
            'Las Chacras, San Luis, Argentina',
            'Cortaderas, San Luis, Argentina',
            'Santa Rosa del Conlara, San Luis, Argentina',
            'Tilisarao, San Luis, Argentina',
            'La Paz, San Luis, Argentina',
            'Papagayos, San Luis, Argentina',
            'Villa Larca, San Luis, Argentina',
            'Los Molles, San Luis, Argentina',
            'Carpintería, San Luis, Argentina'
        ],
        demographics: {
            age_ranges: ['25-34', '35-44', '45-54', '55-64'],
            genders: ['all'],
            household_income: ['all']
        },
        interests: [
            'Comercio mayorista',
            'Distribución de productos',
            'Negocios locales',
            'Emprendimiento',
            'Comercio minorista'
        ]
    }
};

// Función para trackear conversiones de Google Ads
function trackGoogleAdsConversion(action, value = null) {
    if (window.gtag) {
        const conversionAction = googleAdsConfig.conversion_actions[action];
        if (conversionAction) {
            gtag('event', 'conversion', {
                send_to: `${googleAdsConfig.conversion_id}/${googleAdsConfig.conversion_label}`,
                value: value || conversionAction.value,
                currency: conversionAction.currency,
                transaction_id: generateTransactionId(),
                business_type: 'mayorista',
                location: 'merlo_san_luis'
            });
        }
    }
}

// Función para generar ID de transacción
function generateTransactionId() {
    return 'merlo_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// Función para trackear visita al sitio web
function trackWebsiteVisit() {
    trackGoogleAdsConversion('website_visit');
}

// Función para trackear envío de formulario de contacto
function trackContactFormSubmission() {
    trackGoogleAdsConversion('contact_form');
}

// Función para trackear contacto por WhatsApp
function trackWhatsAppContact() {
    trackGoogleAdsConversion('whatsapp_contact');
}

// Función para trackear llamada telefónica
function trackPhoneCall() {
    trackGoogleAdsConversion('phone_call');
}

// Función para trackear visualización de producto
function trackProductView(productName, price) {
    trackGoogleAdsConversion('product_view', price);
}

// Función para trackear agregar al carrito
function trackAddToCart(productName, price) {
    trackGoogleAdsConversion('add_to_cart', price);
}

// Función para trackear compra
function trackPurchase(orderId, totalValue) {
    trackGoogleAdsConversion('purchase', totalValue);
}

// Función para trackear vista del catálogo
function trackCatalogView() {
    trackGoogleAdsConversion('catalog_view');
}

// Función para trackear vista de repartos
function trackRepartosSection() {
    trackGoogleAdsConversion('repartos_section');
}

// Función para trackear búsqueda
function trackSearch(searchTerm) {
    if (window.gtag) {
        gtag('event', 'search', {
            search_term: searchTerm,
            business_type: 'mayorista',
            location: 'merlo_san_luis'
        });
    }
}

// Función para trackear clic en anuncio
function trackAdClick(adGroup, keyword) {
    if (window.gtag) {
        gtag('event', 'ad_click', {
            ad_group: adGroup,
            keyword: keyword,
            business_type: 'mayorista',
            location: 'merlo_san_luis'
        });
    }
}

// Función para trackear impresión de anuncio
function trackAdImpression(adGroup, keyword) {
    if (window.gtag) {
        gtag('event', 'ad_impression', {
            ad_group: adGroup,
            keyword: keyword,
            business_type: 'mayorista',
            location: 'merlo_san_luis'
        });
    }
}

// Función para trackear calidad del anuncio
function trackAdQuality(adGroup, qualityScore) {
    if (window.gtag) {
        gtag('event', 'ad_quality', {
            ad_group: adGroup,
            quality_score: qualityScore,
            business_type: 'mayorista',
            location: 'merlo_san_luis'
        });
    }
}

// Exportar configuración y funciones
window.MerloGoogleAds = {
    config: googleAdsConfig,
    trackGoogleAdsConversion,
    trackWebsiteVisit,
    trackContactFormSubmission,
    trackWhatsAppContact,
    trackPhoneCall,
    trackProductView,
    trackAddToCart,
    trackPurchase,
    trackCatalogView,
    trackRepartosSection,
    trackSearch,
    trackAdClick,
    trackAdImpression,
    trackAdQuality
};

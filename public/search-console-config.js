// Google Search Console Configuration for MERLO Mayorista
window.dataLayer = window.dataLayer || [];

// Configuración de Google Search Console
const searchConsoleConfig = {
    property_url: 'https://merlomayorista.com',
    property_type: 'Web',
    business_name: 'MERLO Mayorista',
    business_type: 'mayorista',
    business_location: {
        country: 'AR',
        region: 'D', // San Luis
        city: 'Merlo'
    },
    target_audience: {
        primary: 'Comerciantes y distribuidores',
        secondary: 'Restaurantes y bares',
        tertiary: 'Instituciones y organizaciones'
    },
    target_keywords: {
        primary: [
            'merlo mayorista',
            'distribuidora merlo',
            'mayorista san luis',
            'productos mayorista merlo',
            'repartos merlo'
        ],
        secondary: [
            'bebidas mayorista',
            'alimentos mayorista',
            'limpieza mayorista',
            'distribuidora san luis',
            'mayorista argentina'
        ],
        long_tail: [
            'distribuidora mayorista merlo san luis',
            'productos mayorista merlo san luis argentina',
            'repartos mayorista merlo san luis',
            'catálogo mayorista merlo',
            'precios mayorista merlo san luis'
        ]
    },
    content_strategy: {
        pages: [
            {
                url: '/',
                title: 'MERLO Mayorista - Distribuidora Mayorista en Merlo, San Luis',
                description: 'Tu distribuidora de confianza en Merlo, San Luis. Productos de calidad al mejor precio mayorista.',
                keywords: ['merlo mayorista', 'distribuidora merlo', 'mayorista san luis']
            },
            {
                url: '/productos',
                title: 'Catálogo de Productos - MERLO Mayorista',
                description: 'Catálogo completo de productos mayoristas. Bebidas, alimentos, limpieza y más.',
                keywords: ['catálogo mayorista', 'productos mayorista', 'bebidas mayorista']
            },
            {
                url: '/repartos',
                title: 'Repartos y Zonas de Entrega - MERLO Mayorista',
                description: 'Repartos en Merlo y toda la zona. Horarios y zonas de entrega a domicilio.',
                keywords: ['repartos merlo', 'entrega domicilio', 'zonas reparto']
            },
            {
                url: '/contacto',
                title: 'Contacto - MERLO Mayorista',
                description: 'Contactá con MERLO Mayorista. WhatsApp, teléfono y formulario de contacto.',
                keywords: ['contacto mayorista', 'merlo mayorista contacto', 'whatsapp mayorista']
            }
        ],
        blog_posts: [
            {
                title: 'Guía de Productos Mayoristas en Merlo',
                description: 'Descubrí los mejores productos mayoristas disponibles en Merlo, San Luis.',
                keywords: ['productos mayorista merlo', 'guía mayorista', 'merlo san luis']
            },
            {
                title: 'Zonas de Reparto en Merlo y Alrededores',
                description: 'Conocé todas las zonas donde realizamos repartos mayoristas en Merlo y alrededores.',
                keywords: ['zonas reparto merlo', 'repartos mayorista', 'entrega domicilio']
            },
            {
                title: 'Ventajas de Comprar al Por Mayor',
                description: 'Descubrí las ventajas de comprar productos al por mayor en MERLO Mayorista.',
                keywords: ['ventajas mayorista', 'comprar por mayor', 'beneficios mayorista']
            }
        ]
    },
    technical_seo: {
        sitemap_url: 'https://merlomayorista.com/sitemap.xml',
        robots_txt_url: 'https://merlomayorista.com/robots.txt',
        canonical_url: 'https://merlomayorista.com/',
        structured_data: {
            organization: true,
            local_business: true,
            product: true,
            breadcrumb: true
        },
        mobile_friendly: true,
        page_speed: 'optimized',
        ssl_certificate: true
    },
    local_seo: {
        google_my_business: {
            name: 'MERLO Mayorista',
            address: 'Merlo, San Luis, Argentina',
            phone: '+54-11-1234-5678',
            website: 'https://merlomayorista.com',
            category: 'Distribuidora Mayorista',
            hours: {
                monday: '08:00-18:00',
                tuesday: '08:00-18:00',
                wednesday: '08:00-18:00',
                thursday: '08:00-18:00',
                friday: '08:00-18:00',
                saturday: '08:00-12:00',
                sunday: 'Cerrado'
            }
        },
        citations: [
            'Google My Business',
            'Facebook',
            'Instagram',
            'WhatsApp Business',
            'Directorio de Empresas de San Luis'
        ]
    }
};

// Función para enviar datos a Google Search Console
function sendToSearchConsole(eventType, data) {
    if (window.gtag) {
        gtag('event', 'search_console_event', {
            event_type: eventType,
            business_name: searchConsoleConfig.business_name,
            business_type: searchConsoleConfig.business_type,
            location: 'merlo_san_luis',
            ...data
        });
    }
}

// Función para trackear búsquedas orgánicas
function trackOrganicSearch(searchTerm, position) {
    sendToSearchConsole('organic_search', {
        search_term: searchTerm,
        position: position,
        source: 'google_organic'
    });
}

// Función para trackear clics en resultados de búsqueda
function trackSearchClick(searchTerm, position, url) {
    sendToSearchConsole('search_click', {
        search_term: searchTerm,
        position: position,
        url: url,
        source: 'google_organic'
    });
}

// Función para trackear impresiones en búsqueda
function trackSearchImpression(searchTerm, position) {
    sendToSearchConsole('search_impression', {
        search_term: searchTerm,
        position: position,
        source: 'google_organic'
    });
}

// Función para trackear errores de rastreo
function trackCrawlError(errorType, url) {
    sendToSearchConsole('crawl_error', {
        error_type: errorType,
        url: url
    });
}

// Función para trackear rendimiento de página
function trackPagePerformance(url, loadTime, score) {
    sendToSearchConsole('page_performance', {
        url: url,
        load_time: loadTime,
        performance_score: score
    });
}

// Función para trackear enlaces internos
function trackInternalLink(fromUrl, toUrl, anchorText) {
    sendToSearchConsole('internal_link', {
        from_url: fromUrl,
        to_url: toUrl,
        anchor_text: anchorText
    });
}

// Función para trackear enlaces externos
function trackExternalLink(fromUrl, toUrl, anchorText) {
    sendToSearchConsole('external_link', {
        from_url: fromUrl,
        to_url: toUrl,
        anchor_text: anchorText
    });
}

// Función para trackear contenido duplicado
function trackDuplicateContent(url1, url2) {
    sendToSearchConsole('duplicate_content', {
        url1: url1,
        url2: url2
    });
}

// Función para trackear problemas de móvil
function trackMobileIssue(issueType, url) {
    sendToSearchConsole('mobile_issue', {
        issue_type: issueType,
        url: url
    });
}

// Exportar configuración y funciones
window.MerloSearchConsole = {
    config: searchConsoleConfig,
    sendToSearchConsole,
    trackOrganicSearch,
    trackSearchClick,
    trackSearchImpression,
    trackCrawlError,
    trackPagePerformance,
    trackInternalLink,
    trackExternalLink,
    trackDuplicateContent,
    trackMobileIssue
};

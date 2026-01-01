// Google Analytics Configuration for MERLO Mayorista
window.dataLayer = window.dataLayer || [];

function gtag() {
    dataLayer.push(arguments);
}

// Configuración básica
gtag('js', new Date());
gtag('config', 'G-XXXXXXXXXX', {
    page_title: 'MERLO Mayorista',
    page_location: window.location.href,
    custom_map: {
        'custom_parameter_1': 'business_type',
        'custom_parameter_2': 'location'
    }
});

// Eventos personalizados para MERLO Mayorista
function trackProductView(productName, category) {
    gtag('event', 'view_item', {
        item_name: productName,
        item_category: category,
        business_type: 'mayorista',
        location: 'merlo_san_luis'
    });
}

function trackAddToCart(productName, price, category) {
    gtag('event', 'add_to_cart', {
        item_name: productName,
        price: price,
        item_category: category,
        business_type: 'mayorista',
        location: 'merlo_san_luis'
    });
}

function trackContactForm() {
    gtag('event', 'contact_form_submit', {
        business_type: 'mayorista',
        location: 'merlo_san_luis'
    });
}

function trackRepartosSection() {
    gtag('event', 'view_repartos_section', {
        business_type: 'mayorista',
        location: 'merlo_san_luis'
    });
}

function trackCatalogView() {
    gtag('event', 'view_catalog', {
        business_type: 'mayorista',
        location: 'merlo_san_luis'
    });
}

// Eventos de navegación
function trackPageView(pageName) {
    gtag('event', 'page_view', {
        page_title: pageName,
        business_type: 'mayorista',
        location: 'merlo_san_luis'
    });
}

// Eventos de búsqueda
function trackSearch(searchTerm) {
    gtag('event', 'search', {
        search_term: searchTerm,
        business_type: 'mayorista',
        location: 'merlo_san_luis'
    });
}

// Eventos de WhatsApp
function trackWhatsAppContact() {
    gtag('event', 'whatsapp_contact', {
        business_type: 'mayorista',
        location: 'merlo_san_luis'
    });
}

// Exportar funciones para uso global
window.MerloAnalytics = {
    trackProductView,
    trackAddToCart,
    trackContactForm,
    trackRepartosSection,
    trackCatalogView,
    trackPageView,
    trackSearch,
    trackWhatsAppContact
};

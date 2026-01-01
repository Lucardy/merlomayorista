// Google Analytics 4 Configuration for MERLO Mayorista
window.dataLayer = window.dataLayer || [];

function gtag() {
    dataLayer.push(arguments);
}

// Configuración GA4
gtag('js', new Date());
gtag('config', 'G-XXXXXXXXXX', {
    page_title: 'MERLO Mayorista',
    page_location: window.location.href,
    business_type: 'mayorista',
    business_location: 'merlo_san_luis',
    business_region: 'san_luis',
    business_country: 'argentina',
    currency: 'ARS',
    language: 'es'
});

// Eventos personalizados para MERLO Mayorista
function trackProductView(productName, category, price) {
    gtag('event', 'view_item', {
        item_name: productName,
        item_category: category,
        price: price,
        currency: 'ARS',
        business_type: 'mayorista',
        location: 'merlo_san_luis'
    });
}

function trackAddToCart(productName, price, category, quantity) {
    gtag('event', 'add_to_cart', {
        item_name: productName,
        price: price,
        item_category: category,
        quantity: quantity,
        currency: 'ARS',
        business_type: 'mayorista',
        location: 'merlo_san_luis'
    });
}

function trackBeginCheckout(totalValue) {
    gtag('event', 'begin_checkout', {
        value: totalValue,
        currency: 'ARS',
        business_type: 'mayorista',
        location: 'merlo_san_luis'
    });
}

function trackPurchase(transactionId, totalValue, tax, shipping) {
    gtag('event', 'purchase', {
        transaction_id: transactionId,
        value: totalValue,
        tax: tax,
        shipping: shipping,
        currency: 'ARS',
        business_type: 'mayorista',
        location: 'merlo_san_luis'
    });
}

function trackContact() {
    gtag('event', 'contact', {
        method: 'contact_form',
        business_type: 'mayorista',
        location: 'merlo_san_luis'
    });
}

function trackWhatsAppContact() {
    gtag('event', 'contact', {
        method: 'whatsapp',
        business_type: 'mayorista',
        location: 'merlo_san_luis'
    });
}

function trackRepartosSection() {
    gtag('event', 'view_item_list', {
        item_list_name: 'repartos_section',
        business_type: 'mayorista',
        location: 'merlo_san_luis'
    });
}

function trackCatalogView() {
    gtag('event', 'view_item_list', {
        item_list_name: 'catalog',
        business_type: 'mayorista',
        location: 'merlo_san_luis'
    });
}

function trackSearch(searchTerm) {
    gtag('event', 'search', {
        search_term: searchTerm,
        business_type: 'mayorista',
        location: 'merlo_san_luis'
    });
}

function trackPageView(pageName) {
    gtag('event', 'page_view', {
        page_title: pageName,
        business_type: 'mayorista',
        location: 'merlo_san_luis'
    });
}

// Eventos de conversión personalizados
function trackLeadGeneration() {
    gtag('event', 'generate_lead', {
        business_type: 'mayorista',
        location: 'merlo_san_luis'
    });
}

function trackPhoneCall() {
    gtag('event', 'contact', {
        method: 'phone',
        business_type: 'mayorista',
        location: 'merlo_san_luis'
    });
}

// Exportar funciones para uso global
window.MerloGA4 = {
    trackProductView,
    trackAddToCart,
    trackBeginCheckout,
    trackPurchase,
    trackContact,
    trackWhatsAppContact,
    trackRepartosSection,
    trackCatalogView,
    trackSearch,
    trackPageView,
    trackLeadGeneration,
    trackPhoneCall
};

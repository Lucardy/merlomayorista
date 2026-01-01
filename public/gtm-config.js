// Google Tag Manager Configuration for MERLO Mayorista
(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-XXXXXXXX');

// Configuración de variables personalizadas para MERLO Mayorista
window.dataLayer = window.dataLayer || [];

// Variables del negocio
dataLayer.push({
    'business_name': 'MERLO Mayorista',
    'business_type': 'mayorista',
    'business_location': 'merlo_san_luis',
    'business_region': 'san_luis',
    'business_country': 'argentina',
    'currency': 'ARS',
    'language': 'es',
    'page_type': 'homepage'
});

// Eventos personalizados
function trackMerloEvent(eventName, parameters) {
    dataLayer.push({
        'event': eventName,
        'business_type': 'mayorista',
        'location': 'merlo_san_luis',
        ...parameters
    });
}

// Eventos específicos del negocio
function trackProductView(productName, category, price) {
    trackMerloEvent('product_view', {
        'product_name': productName,
        'product_category': category,
        'product_price': price,
        'ecommerce': {
            'currencyCode': 'ARS',
            'detail': {
                'products': [{
                    'name': productName,
                    'category': category,
                    'price': price
                }]
            }
        }
    });
}

function trackAddToCart(productName, category, price, quantity) {
    trackMerloEvent('add_to_cart', {
        'product_name': productName,
        'product_category': category,
        'product_price': price,
        'quantity': quantity,
        'ecommerce': {
            'currencyCode': 'ARS',
            'add': {
                'products': [{
                    'name': productName,
                    'category': category,
                    'price': price,
                    'quantity': quantity
                }]
            }
        }
    });
}

function trackRepartosSection() {
    trackMerloEvent('view_repartos_section', {
        'section_name': 'repartos',
        'section_type': 'delivery_info'
    });
}

function trackWhatsAppContact() {
    trackMerloEvent('whatsapp_contact', {
        'contact_method': 'whatsapp',
        'contact_type': 'customer_service'
    });
}

function trackCatalogView() {
    trackMerloEvent('catalog_view', {
        'page_type': 'catalog',
        'content_type': 'product_listing'
    });
}

function trackSearch(searchTerm) {
    trackMerloEvent('search', {
        'search_term': searchTerm,
        'search_type': 'product_search'
    });
}

function trackContactForm() {
    trackMerloEvent('contact_form_submit', {
        'form_type': 'contact',
        'form_location': 'contact_page'
    });
}

function trackPhoneCall() {
    trackMerloEvent('phone_call', {
        'contact_method': 'phone',
        'contact_type': 'customer_service'
    });
}

function trackEmailContact() {
    trackMerloEvent('email_contact', {
        'contact_method': 'email',
        'contact_type': 'customer_service'
    });
}

// Eventos de navegación
function trackPageView(pageName, pageType) {
    trackMerloEvent('page_view', {
        'page_name': pageName,
        'page_type': pageType
    });
}

// Eventos de conversión
function trackLeadGeneration(source) {
    trackMerloEvent('lead_generation', {
        'lead_source': source,
        'lead_type': 'contact_form'
    });
}

function trackPurchase(orderId, totalValue, items) {
    trackMerloEvent('purchase', {
        'order_id': orderId,
        'order_value': totalValue,
        'order_items': items,
        'ecommerce': {
            'currencyCode': 'ARS',
            'purchase': {
                'actionField': {
                    'id': orderId,
                    'revenue': totalValue
                },
                'products': items
            }
        }
    });
}

// Exportar funciones para uso global
window.MerloGTM = {
    trackProductView,
    trackAddToCart,
    trackRepartosSection,
    trackWhatsAppContact,
    trackCatalogView,
    trackSearch,
    trackContactForm,
    trackPhoneCall,
    trackEmailContact,
    trackPageView,
    trackLeadGeneration,
    trackPurchase,
    trackMerloEvent
};

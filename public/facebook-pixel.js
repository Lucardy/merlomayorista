// Facebook Pixel Configuration for MERLO Mayorista
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');

// Configuración básica del Pixel
fbq('init', 'XXXXXXXXXX'); // Reemplazar con tu Pixel ID
fbq('track', 'PageView');

// Eventos personalizados para MERLO Mayorista
function trackProductView(productName, price, category) {
    fbq('track', 'ViewContent', {
        content_name: productName,
        content_category: category,
        value: price,
        currency: 'ARS',
        business_type: 'mayorista',
        location: 'merlo_san_luis'
    });
}

function trackAddToCart(productName, price, category) {
    fbq('track', 'AddToCart', {
        content_name: productName,
        content_category: category,
        value: price,
        currency: 'ARS',
        business_type: 'mayorista',
        location: 'merlo_san_luis'
    });
}

function trackInitiateCheckout(totalValue) {
    fbq('track', 'InitiateCheckout', {
        value: totalValue,
        currency: 'ARS',
        business_type: 'mayorista',
        location: 'merlo_san_luis'
    });
}

function trackPurchase(orderId, totalValue) {
    fbq('track', 'Purchase', {
        content_ids: [orderId],
        value: totalValue,
        currency: 'ARS',
        business_type: 'mayorista',
        location: 'merlo_san_luis'
    });
}

function trackContact() {
    fbq('track', 'Contact', {
        business_type: 'mayorista',
        location: 'merlo_san_luis'
    });
}

function trackWhatsAppContact() {
    fbq('track', 'CustomEvent', {
        event_name: 'WhatsApp_Contact',
        business_type: 'mayorista',
        location: 'merlo_san_luis'
    });
}

function trackRepartosSection() {
    fbq('track', 'CustomEvent', {
        event_name: 'View_Repartos_Section',
        business_type: 'mayorista',
        location: 'merlo_san_luis'
    });
}

// Exportar funciones para uso global
window.MerloFacebookPixel = {
    trackProductView,
    trackAddToCart,
    trackInitiateCheckout,
    trackPurchase,
    trackContact,
    trackWhatsAppContact,
    trackRepartosSection
};

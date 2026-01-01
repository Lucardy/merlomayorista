// Google Merchant Center Configuration for MERLO Mayorista
window.dataLayer = window.dataLayer || [];

// Configuración de Google Merchant Center
const merchantCenterConfig = {
    merchant_id: 'XXXXXXXXXX', // Reemplazar con tu Merchant ID
    business_name: 'MERLO Mayorista',
    business_type: 'mayorista',
    business_location: {
        country: 'AR',
        language: 'es',
        currency: 'ARS'
    },
    feed_config: {
        title: 'MERLO Mayorista - Catálogo de Productos',
        description: 'Catálogo completo de productos mayoristas en Merlo, San Luis',
        link: 'https://merlomayorista.com/productos',
        updated: new Date().toISOString()
    },
    product_categories: {
        bebidas: {
            id: 'bebidas',
            name: 'Bebidas',
            parent: 'alimentos',
            google_category: 'Food, Beverages & Tobacco > Beverages'
        },
        alimentos: {
            id: 'alimentos',
            name: 'Alimentos',
            parent: null,
            google_category: 'Food, Beverages & Tobacco > Food Items'
        },
        limpieza: {
            id: 'limpieza',
            name: 'Productos de Limpieza',
            parent: null,
            google_category: 'Home & Garden > Household Supplies > Household Cleaning Supplies'
        },
        higiene: {
            id: 'higiene',
            name: 'Productos de Higiene',
            parent: null,
            google_category: 'Health & Beauty > Personal Care'
        }
    },
    shipping_config: {
        method: 'delivery',
        cost: '0',
        currency: 'ARS',
        country: 'AR',
        service: 'Reparto a domicilio',
        transit_time: '1-2 días hábiles'
    },
    tax_config: {
        rate: '0.21', // 21% IVA
        country: 'AR',
        region: 'D', // San Luis
        tax_ship: false
    },
    product_attributes: {
        brand: 'MERLO Mayorista',
        condition: 'new',
        availability: 'in stock',
        price_currency: 'ARS',
        shipping_weight_unit: 'kg',
        shipping_length_unit: 'cm'
    }
};

// Función para generar feed de productos
function generateProductFeed(products) {
    const feed = {
        title: merchantCenterConfig.feed_config.title,
        description: merchantCenterConfig.feed_config.description,
        link: merchantCenterConfig.feed_config.link,
        updated: merchantCenterConfig.feed_config.updated,
        products: products.map(product => ({
            id: product.id,
            title: product.nombre,
            description: product.descripcion,
            link: `https://merlomayorista.com/productos/${product.id}`,
            image_link: product.imagen ? `https://merlomayorista.com${product.imagen}` : null,
            additional_image_link: product.imagenes_adicionales || [],
            availability: product.stock > 0 ? 'in stock' : 'out of stock',
            price: `${product.precio} ARS`,
            sale_price: product.precio_oferta ? `${product.precio_oferta} ARS` : null,
            brand: merchantCenterConfig.product_attributes.brand,
            gtin: product.codigo_barras || null,
            mpn: product.codigo || null,
            condition: merchantCenterConfig.product_attributes.condition,
            product_type: product.categoria || 'General',
            google_product_category: getGoogleProductCategory(product.categoria),
            custom_label_0: 'mayorista',
            custom_label_1: 'merlo_san_luis',
            custom_label_2: product.categoria,
            custom_label_3: product.stock > 0 ? 'disponible' : 'sin_stock',
            custom_label_4: product.precio_oferta ? 'oferta' : 'precio_normal',
            shipping_weight: product.peso || '1',
            shipping_length: product.largo || '10',
            shipping_width: product.ancho || '10',
            shipping_height: product.alto || '10',
            material: product.material || null,
            color: product.color || null,
            size: product.tamaño || null,
            age_group: 'adult',
            gender: 'unisex',
            is_bundle: false,
            multipack: 1,
            bundle: false,
            adult: false,
            energy_efficiency_class: null,
            min_energy_efficiency_class: null,
            max_energy_efficiency_class: null,
            tax_category: 'GENERAL',
            tax_rate: '21%',
            shipping_label: 'Reparto a domicilio',
            shipping_country: 'AR',
            shipping_service: 'Reparto a domicilio',
            shipping_price: '0 ARS'
        }))
    };
    
    return feed;
}

// Función para obtener categoría de Google Product
function getGoogleProductCategory(category) {
    const categoryMap = {
        'bebidas': 'Food, Beverages & Tobacco > Beverages',
        'alimentos': 'Food, Beverages & Tobacco > Food Items',
        'limpieza': 'Home & Garden > Household Supplies > Household Cleaning Supplies',
        'higiene': 'Health & Beauty > Personal Care'
    };
    
    return categoryMap[category] || 'Food, Beverages & Tobacco > Food Items';
}

// Función para enviar datos a Google Merchant Center
function sendToMerchantCenter(productData) {
    if (window.gtag) {
        gtag('event', 'merchant_center_product_view', {
            merchant_id: merchantCenterConfig.merchant_id,
            product_id: productData.id,
            product_name: productData.nombre,
            product_category: productData.categoria,
            product_price: productData.precio,
            currency: 'ARS',
            business_type: 'mayorista',
            location: 'merlo_san_luis'
        });
    }
}

// Función para trackear conversiones de Merchant Center
function trackMerchantCenterConversion(productId, value) {
    if (window.gtag) {
        gtag('event', 'merchant_center_purchase', {
            merchant_id: merchantCenterConfig.merchant_id,
            product_id: productId,
            value: value,
            currency: 'ARS',
            business_type: 'mayorista',
            location: 'merlo_san_luis'
        });
    }
}

// Función para actualizar feed de productos
function updateProductFeed(products) {
    const feed = generateProductFeed(products);
    
    // Aquí se enviaría el feed a Google Merchant Center
    console.log('Feed actualizado:', feed);
    
    if (window.gtag) {
        gtag('event', 'merchant_center_feed_update', {
            merchant_id: merchantCenterConfig.merchant_id,
            products_count: products.length,
            business_type: 'mayorista',
            location: 'merlo_san_luis'
        });
    }
}

// Función para validar producto antes de enviar
function validateProduct(product) {
    const errors = [];
    
    if (!product.id) {
        errors.push('ID de producto requerido');
    }
    
    if (!product.nombre) {
        errors.push('Nombre de producto requerido');
    }
    
    if (!product.precio) {
        errors.push('Precio requerido');
    }
    
    if (!product.categoria) {
        errors.push('Categoría requerida');
    }
    
    if (!product.imagen) {
        errors.push('Imagen requerida');
    }
    
    return {
        isValid: errors.length === 0,
        errors: errors
    };
}

// Función para generar XML del feed
function generateXMLFeed(products) {
    const feed = generateProductFeed(products);
    
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">\n';
    xml += '<channel>\n';
    xml += `<title>${feed.title}</title>\n`;
    xml += `<description>${feed.description}</description>\n`;
    xml += `<link>${feed.link}</link>\n`;
    xml += `<lastBuildDate>${feed.updated}</lastBuildDate>\n`;
    
    feed.products.forEach(product => {
        xml += '<item>\n';
        xml += `<g:id>${product.id}</g:id>\n`;
        xml += `<g:title>${product.title}</g:title>\n`;
        xml += `<g:description>${product.description}</g:description>\n`;
        xml += `<g:link>${product.link}</g:link>\n`;
        if (product.image_link) {
            xml += `<g:image_link>${product.image_link}</g:image_link>\n`;
        }
        xml += `<g:availability>${product.availability}</g:availability>\n`;
        xml += `<g:price>${product.price}</g:price>\n`;
        if (product.sale_price) {
            xml += `<g:sale_price>${product.sale_price}</g:sale_price>\n`;
        }
        xml += `<g:brand>${product.brand}</g:brand>\n`;
        xml += `<g:condition>${product.condition}</g:condition>\n`;
        xml += `<g:product_type>${product.product_type}</g:product_type>\n`;
        xml += `<g:google_product_category>${product.google_product_category}</g:google_product_category>\n`;
        xml += `<g:custom_label_0>${product.custom_label_0}</g:custom_label_0>\n`;
        xml += `<g:custom_label_1>${product.custom_label_1}</g:custom_label_1>\n`;
        xml += `<g:custom_label_2>${product.custom_label_2}</g:custom_label_2>\n`;
        xml += `<g:custom_label_3>${product.custom_label_3}</g:custom_label_3>\n`;
        xml += `<g:custom_label_4>${product.custom_label_4}</g:custom_label_4>\n`;
        xml += '</item>\n';
    });
    
    xml += '</channel>\n';
    xml += '</rss>';
    
    return xml;
}

// Exportar configuración y funciones
window.MerloMerchantCenter = {
    config: merchantCenterConfig,
    generateProductFeed,
    getGoogleProductCategory,
    sendToMerchantCenter,
    trackMerchantCenterConversion,
    updateProductFeed,
    validateProduct,
    generateXMLFeed
};

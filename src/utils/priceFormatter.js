/**
 * Utilidades para formatear precios de manera consistente
 */

/**
 * Formatea un precio para mostrar siempre con 2 decimales
 * @param {number|string} price - El precio a formatear
 * @param {string} locale - El locale para formateo (default: 'es-AR')
 * @returns {string} - Precio formateado con símbolo $ y 2 decimales
 */
export const formatPrice = (price, locale = 'es-AR') => {
    // Convertir a número si es string
    const numericPrice = typeof price === 'string' ? parseFloat(price) : price;
    
    // Validar que sea un número válido
    if (isNaN(numericPrice) || numericPrice === null || numericPrice === undefined) {
        return '$ 0,00';
    }
    
    // Formatear con toLocaleString para mantener consistencia
    // minimumFractionDigits: 2 asegura que siempre se muestren 2 decimales
    // maximumFractionDigits: 2 limita a máximo 2 decimales
    return `$ ${numericPrice.toLocaleString(locale, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}`;
};

/**
 * Formatea un precio sin el símbolo $ (útil para cálculos internos)
 * @param {number|string} price - El precio a formatear
 * @param {string} locale - El locale para formateo (default: 'es-AR')
 * @returns {string} - Precio formateado sin símbolo $ pero con 2 decimales
 */
export const formatPriceWithoutSymbol = (price, locale = 'es-AR') => {
    const numericPrice = typeof price === 'string' ? parseFloat(price) : price;
    
    if (isNaN(numericPrice) || numericPrice === null || numericPrice === undefined) {
        return '0,00';
    }
    
    return numericPrice.toLocaleString(locale, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
};

/**
 * Convierte un precio string a número manteniendo la precisión decimal
 * @param {string} priceString - String del precio (ej: "123.45" o "123,45")
 * @returns {number} - Número con precisión decimal
 */
export const parsePrice = (priceString) => {
    if (!priceString) return 0;
    
    // Remover símbolos y espacios
    let cleanPrice = priceString.toString().replace(/[$,\s]/g, '');
    
    // Si tiene punto, asumir formato americano (123.45)
    // Si tiene coma, asumir formato argentino (123,45)
    if (cleanPrice.includes(',')) {
        cleanPrice = cleanPrice.replace(',', '.');
    }
    
    const parsed = parseFloat(cleanPrice);
    return isNaN(parsed) ? 0 : parsed;
};

export default {
    formatPrice,
    formatPriceWithoutSymbol,
    parsePrice
};

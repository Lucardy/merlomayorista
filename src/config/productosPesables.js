// Configuración de productos pesables
// Estos productos tienen un precio base que se multiplica por el peso típico
// 
// Ejemplo de uso:
// - Producto con código "2488" (PROVOLETA EL CONDE TROZO) tiene peso típico de 0.3 kg
// - Si el precio base es $1000, el precio final será: $1000 × 0.3 = $300
// - Esto se aplica automáticamente en el catálogo, carrito y páginas de detalle

export const PRODUCTOS_PESABLES = {
    // Quesos
    "2488": { nombre: "PROVOLETA EL CONDE TROZO", peso: 0.3, unidad: "kg" },
    "935": { nombre: "PROVOLETA SAN FRANCISCO TROZO", peso: 0.3, unidad: "kg" },
    "444": { nombre: "CREMOSO CREMIGAL", peso: 4.0, unidad: "kg" },
    "2428": { nombre: "CREMOSO EL CONDE", peso: 4.5, unidad: "kg" },
    "3914": { nombre: "CREMOSO MILKAUT AL VACIO", peso: 4.0, unidad: "kg" },
    "927": { nombre: "CREMOSO SAN FRANCISCO", peso: 4.5, unidad: "kg" },
    "4078": { nombre: "MOZZARELLA CREMIGAL", peso: 3.5, unidad: "kg" },
    "929": { nombre: "MOZZARELLA SAN FRANCISCO", peso: 5.0, unidad: "kg" },
    "431": { nombre: "POR SALUT CREMIGAL", peso: 4.5, unidad: "kg" },
    "448": { nombre: "POR SALUT CREMIGAL SIN SAL", peso: 4.5, unidad: "kg" },
    "3915": { nombre: "POR SALUT MILKAUT", peso: 4.0, unidad: "kg" },
    "6567": { nombre: "QUESO AZUL EMPERADOR HORMA", peso: 2.5, unidad: "kg" },
    "06118": { nombre: "QUESO AZUL LA QUESERA 1/2 HORMA", peso: 1.3, unidad: "kg" },
    "354": { nombre: "QUESO AZUL LA QUESERA HORMA", peso: 2.5, unidad: "kg" },
    "359": { nombre: "GRUYERITO LA QUESERA", peso: 14.0, unidad: "kg" },
    "360": { nombre: "PARMESANO LA QUESERA", peso: 12.0, unidad: "kg" },
    "06311": { nombre: "PROVOLONE LA QUESERA", peso: 6.0, unidad: "kg" },
    "2671": { nombre: "REGGIANITO EL CONDE", peso: 6.0, unidad: "kg" },
    "6396": { nombre: "REGGIANITO LA QUESERA HORMA", peso: 7.0, unidad: "kg" },
    "2578": { nombre: "REGGIANITO SAN FRANCISCO", peso: 4.0, unidad: "kg" },
    "3290": { nombre: "ROMANO EL CONDE", peso: 4.0, unidad: "kg" },
    "3202": { nombre: "ROMANO SAN FRANCISCO", peso: 4.0, unidad: "kg" },
    "2365": { nombre: "SBRINZ LA QUESERA", peso: 7.0, unidad: "kg" },
    "2573": { nombre: "CHEDDAR LA QUESERA BARRA", peso: 3.0, unidad: "kg" },
    "3820": { nombre: "DANBO MILKAUT", peso: 4.5, unidad: "kg" },
    "2433": { nombre: "FONTINA EL CONDE", peso: 4.0, unidad: "kg" },
    "2373": { nombre: "FONTINA SAN FRANCISCO", peso: 4.0, unidad: "kg" },
    "2498": { nombre: "MOZZARELLA CREMIGAL BARRA", peso: 4.0, unidad: "kg" },
    "2432": { nombre: "PATEGRAS EL CONDE", peso: 5.0, unidad: "kg" },
    "938": { nombre: "PATEGRAS SAN FRANCISCO", peso: 5.0, unidad: "kg" },
    "2489": { nombre: "PROVOLETA EL CONDE BARRA", peso: 4.5, unidad: "kg" },
    "931": { nombre: "PROVOLETA SAN FRANCISCO EN BARRA", peso: 4.5, unidad: "kg" },
    "3716": { nombre: "PROVOLETA SANTA ROSA BARRA PARR", peso: 4.5, unidad: "kg" },
    "4243": { nombre: "PROVOLONE LA QUESERA HILADO", peso: 4.5, unidad: "kg" },
    "2431": { nombre: "SARDO EL CONDE", peso: 3.0, unidad: "kg" },
    "932": { nombre: "SARDO SAN FRANCISCO", peso: 3.0, unidad: "kg" },
    "445": { nombre: "TYBO CREMIGAL BARRA", peso: 4.5, unidad: "kg" },
    "2429": { nombre: "TYBO EL CONDE BARRA", peso: 4.5, unidad: "kg" },
    "928": { nombre: "TYBO SAN FRANCISCO", peso: 4.5, unidad: "kg" },

    // Fiambres y embutidos
    "668": { nombre: "MORTADELA 214 BOCHA", peso: 3.5, unidad: "kg" },
    "682": { nombre: "MORTADELA BOCHA CHAMPION", peso: 3.0, unidad: "kg" },
    "3753": { nombre: "QUESO DE CERDO 214", peso: 2.5, unidad: "kg" },
    "2323": { nombre: "SALCHICHON 214 PRIMAVERA", peso: 2.5, unidad: "kg" },
    "353": { nombre: "LONGANIZA CAGNOLI CALABRESA", peso: 1.0, unidad: "kg" },
    "2601": { nombre: "SALAME 214 KG BASTON FINO", peso: 1.0, unidad: "kg" },
    "2602": { nombre: "SALAME 214 KG BASTON GRUESO", peso: 1.0, unidad: "kg" },
    "2944": { nombre: "SALAME CAGNOLI KG BASTON FINO", peso: 1.0, unidad: "kg" },
    "2945": { nombre: "SALAME CAGNOLI KG BASTON GRUESO", peso: 1.0, unidad: "kg" },
    "3252": { nombre: "SALAME CAGNOLI KG PEPPERONI", peso: 1.0, unidad: "kg" },
    "2741": { nombre: "SALAME MILAN 214 GRANDE", peso: 2.5, unidad: "kg" },
    "2570": { nombre: "SALAME MILAN CAGNOLI", peso: 2.5, unidad: "kg" },
    "654": { nombre: "SALAME MILAN CHAMPION CORTO", peso: 2.0, unidad: "kg" },
    "3253": { nombre: "LONGANIZA CAGNOLI A LA ESPAÑOLA", peso: 1.0, unidad: "kg" },
    "665": { nombre: "SALAME 214 KG CANDELARIO", peso: 0.15, unidad: "kg" },
    "3071": { nombre: "SALAME 214 KG CANTIMPALO", peso: 0.15, unidad: "kg" },
    "6039": { nombre: "SALAMIN 214 CRIOLLO", peso: 0.15, unidad: "kg" },
    "663": { nombre: "SALAMIN 214 KG FINO", peso: 0.15, unidad: "kg" },
    "664": { nombre: "SALAMIN 214 KG GRUESO", peso: 0.15, unidad: "kg" },
    "2569": { nombre: "SALAMIN CAGNOLI KG FINO TANDILERO", peso: 0.15, unidad: "kg" },
    "2440": { nombre: "SALAMIN CAGNOLI KG GRUESO TANDILERO", peso: 0.15, unidad: "kg" },
    "656": { nombre: "FIAMBRE P/ EMPAREDADOS 214", peso: 5.0, unidad: "kg" },
    "672": { nombre: "JAMON 214 ETIQUETA DORADA", peso: 5.5, unidad: "kg" },
    "3527": { nombre: "JAMON COCIDO 214 RECT S/CUERO", peso: 4.5, unidad: "kg" },
    "2439": { nombre: "JAMON COCIDO CAGNOLI BARRIL", peso: 6.0, unidad: "kg" },
    "2494": { nombre: "JAMON COCIDO CAGNOLI COCCION LENTA", peso: 6.0, unidad: "kg" },
    "651": { nombre: "LOMO 214 IBERICO DELICATO", peso: 1.5, unidad: "kg" },
    "2571": { nombre: "LOMO CAGNOLI HORNEADO F/HIERBAS", peso: 1.0, unidad: "kg" },
    "674": { nombre: "PALETA DE CERDO 214", peso: 5.0, unidad: "kg" },
    "673": { nombre: "PATA DE CERDO 214", peso: 5.5, unidad: "kg" },
    "3201": { nombre: "PATA DE CERDO CAGNOLI BARRA", peso: 6.0, unidad: "kg" },
    "670": { nombre: "BONDIOLA 214 AL VACIO", peso: 1.0, unidad: "kg" },
    "2496": { nombre: "BONDIOLA CAGNOLI", peso: 1.0, unidad: "kg" },
    "2767": { nombre: "JAMON CRUDO PRIGIONE LISTO 1/2", peso: 3.5, unidad: "kg" },
    "676": { nombre: "PANCETA 214 AHUMADA", peso: 1.5, unidad: "kg" },
    "677": { nombre: "PANCETA 214 SALADA", peso: 1.0, unidad: "kg" },
    "675": { nombre: "PANCETA 214 TIERNIZADA", peso: 1.0, unidad: "kg" },
    "3255": { nombre: "PANCETA CAGNOLI AHUMADA", peso: 1.5, unidad: "kg" },
    "667": { nombre: "LONGANIZA 214", peso: 1.0, unidad: "kg" },
    "3069": { nombre: "LONGANIZA CAGNOLI A LA ESPAÑOLA BASTON", peso: 1.0, unidad: "kg" },
    "6118": { nombre: "SPIANATA CAGNOLI KG", peso: 1.0, unidad: "kg" }
};

// Función para verificar si un producto es pesable
export const esProductoPesable = (codigoProducto) => {
    return PRODUCTOS_PESABLES.hasOwnProperty(codigoProducto.toString());
};

// Función para obtener la información de peso de un producto
export const obtenerPesoProducto = (codigoProducto) => {
    return PRODUCTOS_PESABLES[codigoProducto.toString()] || null;
};

// Función para calcular el precio final de un producto pesable
export const calcularPrecioPesable = (precioBase, codigoProducto) => {
    const infoPeso = obtenerPesoProducto(codigoProducto);
    if (!infoPeso) {
        return precioBase; // Si no es pesable, devolver precio original
    }
    return precioBase * infoPeso.peso;
};

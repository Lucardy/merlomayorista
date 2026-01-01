import React from 'react';
import './ProductoEstado.css';

const ProductoEstado = ({ estado }) => {
    if (estado === 'stock-bajo') {
        return (
            <span className="pm-stock-bajo" role="status">
                Stock Bajo
            </span>
        );
    }

    if (estado === 'sin-stock' || estado === 'inactivo') {
        return (
            <span className="pm-sin-stock" role="status">
                Sin Stock
            </span>
        );
    }

    return null;
};

export default ProductoEstado; 
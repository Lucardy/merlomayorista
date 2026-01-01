import React from 'react';
import ProductoCard from '../ProductoCard/ProductoCard';
import './ProductosLista.css';
import { useCategorias } from '../../../context/CategoriasContext';

const ProductosLista = ({ productos, isLoading }) => {
    const { categorias } = useCategorias();
    const mapaCategorias = new Map(categorias.map(c => [c.id, c]));

    if (isLoading) {
        return (
            <div className="productos-lista">
                {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="producto-card-skeleton">
                        <div className="skeleton-img" />
                        <div className="skeleton-line long" />
                        <div className="skeleton-line medium" />
                        <div className="skeleton-line short" />
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className="productos-lista">
            {productos.map((producto) => (
                <ProductoCard 
                    key={producto.id} 
                    producto={{
                        ...producto,
                        categoria_nombre: mapaCategorias.get(producto.categoria_id)?.nombre || producto.categoria_nombre
                    }}
                />
            ))}
        </div>
    );
};

export default ProductosLista; 
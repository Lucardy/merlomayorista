import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { useProductos } from '../../../context/ProductosContext';
import ProductoCard from '../../Catalogo/ProductoCard/ProductoCard';
import './ProductosDestacados.css';

const ProductosDestacados = () => {
    const navigate = useNavigate();
    const { productos, loading: productosLoading } = useProductos();
    const [currentIndex, setCurrentIndex] = useState(0);
    const [loading, setLoading] = useState(true);

    // Debug: Log de productos recibidos
    console.log('ProductosDestacados - Total productos:', productos.length);
    console.log('ProductosDestacados - Productos con destacado:', productos.filter(p => p.destacado).length);
    console.log('ProductosDestacados - Productos destacados:', productos.filter(p => p.destacado));

    // Obtener productos destacados (productos marcados como destacados)
    const productosDestacados = productos
        .filter(producto => {
            // Mostrar solo productos marcados como destacados y activos
            // Ser más flexible con el tipo de dato (puede ser boolean, string "1", o número 1)
            const esDestacado = producto.destacado === true || 
                               producto.destacado === 1 || 
                               producto.destacado === "1" || 
                               producto.destacado === "true";
            const esActivo = producto.estado === 'activo';
            console.log(`Producto ${producto.nombre}: destacado=${producto.destacado} (tipo: ${typeof producto.destacado}), estado=${producto.estado}, esDestacado=${esDestacado}, esActivo=${esActivo}`);
            return esActivo && esDestacado;
        })
        .slice(0, 8); // Limitar a 8 productos

    console.log('ProductosDestacados - Productos filtrados:', productosDestacados.length);

    useEffect(() => {
        setLoading(productosLoading);
    }, [productosLoading]);

    const nextSlide = () => {
        setCurrentIndex((prevIndex) => 
            prevIndex + 4 >= productosDestacados.length ? 0 : prevIndex + 4
        );
    };

    const prevSlide = () => {
        setCurrentIndex((prevIndex) => 
            prevIndex - 4 < 0 ? Math.max(0, productosDestacados.length - 4) : prevIndex - 4
        );
    };

    if (loading) {
        return (
            <section className="productos-destacados">
                <div className="destacados-container">
                    <h2 className="destacados-title">⭐ Productos Destacados</h2>
                    <div className="destacados-loading">Cargando productos...</div>
                </div>
            </section>
        );
    }

    // Si no hay productos destacados, mostrar un mensaje en lugar de ocultar
    if (productosDestacados.length === 0) {
        return (
            <section className="productos-destacados">
                <div className="destacados-container">
                    <h2 className="destacados-title">⭐ Productos Destacados</h2>
                    <p className="destacados-subtitle">
                        Nuestras mejores opciones seleccionadas especialmente para ti
                    </p>
                    <div className="destacados-empty">
                        <p>No hay productos destacados en este momento.</p>
                        <p>¡Pronto tendremos nuevas selecciones para ti!</p>
                    </div>
                </div>
            </section>
        );
    }

    const visibleProducts = productosDestacados.slice(currentIndex, currentIndex + 4);

    return (
        <section className="productos-destacados">
            <div className="destacados-container">
                <h2 className="destacados-title">⭐ Productos Destacados</h2>
                <p className="destacados-subtitle">
                    Nuestras mejores opciones seleccionadas especialmente para ti
                </p>
                
                <div className="destacados-carousel">
                    <button 
                        className="destacados-carousel-btn prev" 
                        onClick={prevSlide}
                        aria-label="Productos anteriores"
                    >
                        <FaChevronLeft />
                    </button>

                    <div className="destacados-grid">
                        {visibleProducts.map((producto) => (
                            <ProductoCard key={producto.id} producto={producto} />
                        ))}
                    </div>

                    <button 
                        className="destacados-carousel-btn next" 
                        onClick={nextSlide}
                        aria-label="Siguientes productos"
                    >
                        <FaChevronRight />
                    </button>
                </div>

                <div className="destacados-ver-mas-container">
                    <button 
                        className="destacados-ver-mas-btn"
                        onClick={() => navigate('/productos')}
                    >
                        VER TODO EL CATÁLOGO
                    </button>
                </div>
            </div>
        </section>
    );
};

export default ProductosDestacados; 
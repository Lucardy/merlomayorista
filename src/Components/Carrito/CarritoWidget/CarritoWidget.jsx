import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCarrito } from '../../../context/CarritoContext';
import './CarritoWidget.css';

const CarritoWidget = () => {
    const { carrito } = useCarrito();
    const [cartAnimation, setCartAnimation] = useState(false);
    const [prevCartCount, setPrevCartCount] = useState(0);

    // Detectar cambios en el carrito para animación
    useEffect(() => {
        const cantidadItems = carrito.reduce((total, item) => total + item.cantidad, 0);
        
        // Solo animar si hay productos y la cantidad cambió
        if (cantidadItems > 0 && cantidadItems !== prevCartCount) {
            setCartAnimation(true);
            const timer = setTimeout(() => setCartAnimation(false), 800);
            return () => clearTimeout(timer);
        }
        
        setPrevCartCount(cantidadItems);
    }, [carrito, prevCartCount]);

    const cantidadItems = carrito.reduce((total, item) => total + item.cantidad, 0);

    // SVG del carrito más elegante
    const CartIcon = () => (
        <svg 
            width="24" 
            height="24" 
            viewBox="0 0 24 24" 
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
            className="cart-icon"
        >
            <path 
                d="M9 22C9.55228 22 10 21.5523 10 21C10 20.4477 9.55228 20 9 20C8.44772 20 8 20.4477 8 21C8 21.5523 8.44772 22 9 22Z" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
            />
            <path 
                d="M20 22C20.5523 22 21 21.5523 21 21C21 20.4477 20.5523 20 20 20C19.4477 20 19 20.4477 19 21C19 21.5523 19.4477 22 20 22Z" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
            />
            <path 
                d="M1 1H5L7.68 14.39C7.77144 14.8504 8.02191 15.264 8.38755 15.5583C8.75318 15.8526 9.2107 16.009 9.68 16H19.4C19.8693 16.009 20.3268 15.8526 20.6925 15.5583C21.0581 15.264 21.3086 14.8504 21.4 14.39L23 6H6" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
            />
        </svg>
    );

    return (
        <Link to="/carrito" className="nav-icon cart-button" aria-label="Ver carrito">
            <CartIcon />
            {cantidadItems > 0 && (
                <span 
                    className={`cart-count ${cartAnimation ? 'adding' : ''}`} 
                    aria-label={`${cantidadItems} items en el carrito`}
                >
                    {cantidadItems}
                </span>
            )}
        </Link>
    );
};

export default CarritoWidget; 
import React from 'react';
import Button from '../../UI/Button/Button';
import {
    PRODUCTO_PRECIO,
    PRODUCTO_PRECIO_OFERTA,
    PRODUCTO_CODIGO
} from '../../../constants/productos';
import { esProductoPesable, obtenerPesoProducto } from '../../../config/productosPesables';
import { useCarrito } from '../../../context/CarritoContext';
import { useCanViewPrices } from '../../../hooks/useCanViewPrices';
import './CarritoItems.css';
import { buildImageUrl } from '../../../config/api';

const CarritoItems = ({ items, onUpdateQuantity, onRemove }) => {
    const { getPrecioProducto } = useCarrito();
    const canViewPrices = useCanViewPrices();
    
    // Función para obtener la imagen principal
    const getImagenPrincipal = (producto) => {
        if (producto.imagenes && producto.imagenes.length > 0) {
            const ruta = producto.imagenes[0].ruta;
            return buildImageUrl(ruta);
        }
        return null;
    };

    const getImageUrl = (ruta) => {
        return buildImageUrl(ruta);
    };

    // Función para renderizar el precio con etiqueta de oferta y productos pesables
    const renderPrecioCarrito = (producto) => {
        // Si el usuario no puede ver precios, mostrar mensaje de login
        if (!canViewPrices) {
            return (
                <div className="carrito-precio-container">
                    <div className="carrito-precio-no-disponible">
                        <span className="carrito-precio-login-texto">
                            Precios disponibles para comercios
                        </span>
                    </div>
                </div>
            );
        }

        const precioOferta = producto[PRODUCTO_PRECIO_OFERTA];
        const precioNormal = producto[PRODUCTO_PRECIO];
        const precioFinal = getPrecioProducto(producto);
        const codigoProducto = producto[PRODUCTO_CODIGO];
        const esPesable = codigoProducto ? esProductoPesable(codigoProducto) : false;
        const infoPeso = esPesable ? obtenerPesoProducto(codigoProducto) : null;
        
        // Determinar el precio base para mostrar
        let precioBase;
        if (precioOferta && precioOferta > 0) {
            precioBase = precioOferta;
        } else {
            precioBase = precioNormal;
        }
        
        return (
            <div className="carrito-precio-container">
                {/* Mostrar precio por kilogramo para productos pesables */}
                {esPesable && (
                    <div className="carrito-precio-base">
                        <span className="carrito-precio-por-kg">
                            <strong>Valor por Kilogramo:</strong> ${precioBase.toLocaleString('es-AR')}
                        </span>
                    </div>
                )}
                
                {/* Mostrar precio final solo para productos NO pesables */}
                {!esPesable && (
                    <div className="carrito-precio-final">
                        {precioOferta && precioOferta > 0 ? (
                            <div className="carrito-precio-oferta">
                                <span className="carrito-precio-original tachado">${precioNormal.toLocaleString('es-AR')}</span>
                                <span className="carrito-precio-actual">${precioFinal.toLocaleString('es-AR')}</span>
                                <span className="carrito-oferta-badge">Oferta</span>
                            </div>
                        ) : (
                            <span className="carrito-precio-normal">${precioFinal.toLocaleString('es-AR')}</span>
                        )}
                    </div>
                )}
                
                {/* Información del cálculo para productos pesables - solo mostrar el cálculo, no el precio final */}
                {esPesable && (
                    <div className="carrito-peso-info-adicional">
                        <span className="carrito-peso-calculo">
                            ${precioBase.toLocaleString('es-AR')} × {infoPeso.peso} kg
                        </span>
                        <span className="carrito-peso-nota">
                            Peso aproximado: {infoPeso.peso} kg
                        </span>
                    </div>
                )}
            </div>
        );
    };

    if (items.length === 0) {
        return (
            <div className="carrito-items carrito-vacio">
                <p>No hay productos en el carrito</p>
            </div>
        );
    }

    return (
        <div className="carrito-items">
            <div className="carrito-items-header">
                <div>Img</div>
                <div>Producto</div>
                <div>Cant.</div>
                <div>Precio</div>
                <div>Subt.</div>
                <div></div>
            </div>
            {items.map((item) => (
                <div key={item.id} className="carrito-item">
                    {getImagenPrincipal(item) ? (
                        <img 
                            src={getImagenPrincipal(item)} 
                            alt={item.nombre} 
                            className="item-imagen"
                            onError={(e) => {
                                e.target.onerror = null;
                                e.target.style.display = 'none';
                            }}
                        />
                    ) : (
                        <div className="item-sin-imagen">
                            <span>Sin imagen</span>
                        </div>
                    )}
                    <div className="item-nombre-simple">{item.nombre}</div>
                    <div className="item-cantidad-col">
                        <Button
                            onClick={() => onUpdateQuantity(item.id, item.cantidad - 1)}
                            disabled={item.cantidad <= 1}
                            variant="outline"
                            size="small"
                            className="cantidad-btn"
                            aria-label="Disminuir cantidad"
                        >
                            −
                        </Button>
                        <span className="cantidad-valor">{item.cantidad}</span>
                        <Button
                            onClick={() => onUpdateQuantity(item.id, item.cantidad + 1)}
                            variant="outline"
                            size="small"
                            className="cantidad-btn"
                            aria-label="Aumentar cantidad"
                        >
                            +
                        </Button>
                    </div>
                    <div className="item-precio-col">
                        {renderPrecioCarrito(item)}
                    </div>
                    <div className="item-subtotal-col">
                        {!canViewPrices ? (
                            <span className="carrito-precio-login-texto">
                                Precios disponibles para comercios
                            </span>
                        ) : (
                            `$${(getPrecioProducto(item) * item.cantidad).toLocaleString('es-AR')}`
                        )}
                    </div>
                    <Button
                        onClick={() => onRemove(item.id)}
                        variant="danger"
                        size="small"
                        className="item-eliminar"
                        aria-label="Eliminar producto"
                    >
                        <svg 
                            width="14" 
                            height="14" 
                            viewBox="0 0 24 24" 
                            fill="none" 
                            stroke="currentColor" 
                            strokeWidth="2" 
                            strokeLinecap="round" 
                            strokeLinejoin="round"
                        >
                            <path d="M3 6h18"></path>
                            <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                        </svg>
                    </Button>
                </div>
            ))}
        </div>
    );
};

export default CarritoItems; 
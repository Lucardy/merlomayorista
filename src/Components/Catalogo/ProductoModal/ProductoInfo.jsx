import React, { useState } from 'react';
import { useCategorias } from '../../../context/CategoriasContext';
import { useCarrito } from '../../../context/CarritoContext';
import AgregarAlCarrito from '../../UI/AgregarAlCarrito/AgregarAlCarrito';
import TallesModal from '../TallesModal/TallesModal';
import {
    PRODUCTO_PRECIO,
    PRODUCTO_PRECIO_OFERTA,
    PRODUCTO_PRECIO_TRANSFERENCIA,
    PRODUCTO_CODIGO
} from '../../../constants/productos';
import { esProductoPesable, obtenerPesoProducto } from '../../../config/productosPesables';
import { useCanViewPrices } from '../../../hooks/useCanViewPrices';
import './ProductoInfo.css';

const ProductoInfo = ({ producto }) => {
    const { categorias } = useCategorias();
    const { agregarAlCarrito } = useCarrito();
    const [tallesModalOpen, setTallesModalOpen] = useState(false);
    const canViewPrices = useCanViewPrices();

    const {
        nombre,
        id,
        [PRODUCTO_PRECIO]: precio,
        [PRODUCTO_PRECIO_OFERTA]: precioOferta,
        [PRODUCTO_PRECIO_TRANSFERENCIA]: precioTransferencia,
        categoria_id,
        descripcion
    } = producto;

    const categoriaNombre = categorias.find(cat => cat.id === categoria_id)?.nombre || 'Sin categoría';

    // Función para renderizar los precios
    const renderPrecios = () => {
        // Si el usuario no puede ver precios, mostrar mensaje de login
        if (!canViewPrices) {
            return (
                <div className="pm-precios">
                    <div className="pm-precio-no-disponible">
                        <span className="pm-precio-login-texto">
                            Precios disponibles para comercios
                        </span>
                    </div>
                </div>
            );
        }

        const tieneOferta = precioOferta && precioOferta > 0;
        const tieneTransferencia = precioTransferencia && precioTransferencia > 0;
        const codigoProducto = producto[PRODUCTO_CODIGO];
        const esPesable = codigoProducto ? esProductoPesable(codigoProducto) : false;
        const infoPeso = esPesable ? obtenerPesoProducto(codigoProducto) : null;
        
        // Para productos pesables, mostrar el precio base (oferta o normal)
        let precioAMostrar = tieneOferta ? precioOferta : precio;
        
        return (
            <div className="pm-precios">
                {tieneOferta ? (
                    <div className="pm-precio-oferta">
                        <span className="pm-precio-original tachado">$ {precio.toLocaleString()}</span>
                        <span className="pm-precio-actual">$ {precioAMostrar.toLocaleString()}</span>
                    </div>
                ) : (
                    <div className="pm-precio-normal">
                        <span className="pm-precio-actual">$ {precioAMostrar.toLocaleString()}</span>
                    </div>
                )}
                
                {/* Información de precio por kilogramo para productos pesables */}
                {esPesable && (
                    <div className="pm-peso-info">
                        <span className="pm-peso-precio-base">
                            <strong>Valor por Kilogramo:</strong> $ {precioAMostrar.toLocaleString()}
                        </span>
                        <span className="pm-peso-nota">
                            Peso aproximado del producto: {infoPeso.peso} kg
                        </span>
                    </div>
                )}
                
                {tieneTransferencia && (
                    <div className="pm-precio-transferencia">
                        <span className="pm-transferencia-texto">Abonando por transferencia $ {precioTransferencia.toLocaleString()}</span>
                    </div>
                )}
            </div>
        );
    };

    const handleAgregarAlCarrito = (producto, cantidad) => {
        agregarAlCarrito(producto, cantidad);
    };

    return (
        <div className="pm-info-col">
            <h2 className="pm-title">{nombre}</h2>
            <div className="pm-category">{categoriaNombre}</div>
            {descripcion && <div className="pm-desc">{descripcion}</div>}
            {renderPrecios()}
            <AgregarAlCarrito
                producto={producto}
                onAgregar={handleAgregarAlCarrito}
                disabled={producto.estado === 'sin-stock' || producto.estado === 'inactivo'}
            />
        </div>
    );
};

export default ProductoInfo; 
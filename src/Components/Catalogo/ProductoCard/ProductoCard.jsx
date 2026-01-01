import React, { memo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCarrito } from '../../../context/CarritoContext';
import { useCategorias } from '../../../context/CategoriasContext';
import { useToast } from '../../../context/ToastContext';
import ProductoModal from '../ProductoModal/ProductoModal';
import {
    PRODUCTO_ID,
    PRODUCTO_NOMBRE,
    PRODUCTO_PRECIO,
    PRODUCTO_PRECIO_OFERTA,
    PRODUCTO_PRECIO_TRANSFERENCIA,
    PRODUCTO_CATEGORIA_ID,
    PRODUCTO_ESTADO,
    PRODUCTO_DESTACADO,
    PRODUCTO_ADICIONAL,
    PRODUCTO_CODIGO
} from '../../../constants/productos';
import { esProductoPesable, calcularPrecioPesable, obtenerPesoProducto } from '../../../config/productosPesables';
import { useAuth } from '../../../context/AuthContext';
import { productosService } from '../../../services/api';
import EliminarProducto from '../../Productos/EliminarProducto';
import Button from '../../UI/Button/Button';
import Tag from '../../UI/Tag/Tag';
import { FaEdit, FaTrash } from 'react-icons/fa';
import './ProductoCard.css';
import Modal from '../../UI/Modal/Modal';
import FormModal from '../../UI/Modal/FormModal';
import FormProducto from '../../Productos/FormProducto';
import { useProductos } from '../../../context/ProductosContext';
import { buildImageUrl } from '../../../config/api';
import { useCanViewPrices } from '../../../hooks/useCanViewPrices';
import { formatPrice } from '../../../utils/priceFormatter';

const ProductoCard = memo(({ producto }) => {
    const navigate = useNavigate();
    const { categorias } = useCategorias();
    const { agregarAlCarrito } = useCarrito();
    const { user } = useAuth();
    const { eliminarProducto } = useProductos();
    const { showError, showSuccess } = useToast();
    const canViewPrices = useCanViewPrices();
    
    const [imagenCargada, setImagenCargada] = useState(false);
    const [mostrarControles, setMostrarControles] = useState(false);
    const [cantidad, setCantidad] = useState(1);
    const [modalAbierto, setModalAbierto] = useState(false);
    const [modalEditar, setModalEditar] = useState(false);
    const [modalEliminar, setModalEliminar] = useState(false);
    const [productoEditar, setProductoEditar] = useState(null);
    const {
        [PRODUCTO_ID]: id,
        [PRODUCTO_NOMBRE]: nombre,
        [PRODUCTO_PRECIO]: precio,
        [PRODUCTO_PRECIO_OFERTA]: precioOferta,
        [PRODUCTO_PRECIO_TRANSFERENCIA]: precioTransferencia,
        [PRODUCTO_CATEGORIA_ID]: categoriaId,
        [PRODUCTO_ESTADO]: estado,
        [PRODUCTO_DESTACADO]: destacado,
        [PRODUCTO_ADICIONAL]: adicional,
        imagenes = []
    } = producto;

    // Función para obtener la imagen principal
    const getImagenPrincipal = () => {
        if (imagenes && imagenes.length > 0) {
            const ruta = imagenes[0].ruta;
            return buildImageUrl(ruta);
        }
        return null;
    };

    const getImageUrl = (ruta) => {
        return buildImageUrl(ruta);
    };

    // Función para obtener el nombre de la categoría
    const getCategoriaNombre = (categoriaId) => {
        const categoria = categorias.find(cat => cat.id === categoriaId);
        return categoria ? categoria.nombre : 'Sin categoría';
    };

    // Función para renderizar los precios
    const renderPrecios = () => {
        // Si el usuario no puede ver precios, mostrar mensaje de login
        if (!canViewPrices) {
            return (
                <div className="producto-precios">
                    <div className="precio-no-disponible">
                        <span className="precio-login-texto">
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
            <div className="producto-precios">
                {/* Espacio para precio original (siempre presente) */}
                <div className="precio-original-container">
                    {tieneOferta ? (
                        <span className="precio-original tachado">{formatPrice(precio)}</span>
                    ) : (
                        <span className="precio-original-placeholder"></span>
                    )}
                </div>
                
                {/* Espacio para precio actual y badge */}
                <div className="precio-actual-container">
                    {tieneOferta ? (
                        <div className="precio-actual-con-oferta">
                            <span className="precio-actual">{formatPrice(precioAMostrar)}</span>
                            <span className="badge-oferta">OFERTA</span>
                        </div>
                    ) : (
                        <div className="precio-actual-sin-oferta">
                            <span className="precio-actual">{formatPrice(precioAMostrar)}</span>
                            <span className="badge-oferta-placeholder"></span>
                        </div>
                    )}
                </div>
                
                {/* Información de precio por kilogramo para productos pesables */}
                {esPesable && (
                    <div className="producto-peso-info">
                        <span className="peso-precio-base">
                            <strong>Valor por Kilogramo:</strong> {formatPrice(precioAMostrar)}
                        </span>
                        <span className="peso-nota">
                            Peso aproximado del producto: {infoPeso.peso} kg
                        </span>
                    </div>
                )}
                
                {/* Espacio para precio de transferencia */}
                <div className="precio-transferencia-container">
                    {tieneTransferencia ? (
                        <div className="precio-transferencia">
                            <span className="transferencia-texto">{formatPrice(precioTransferencia)} con Transferencia o depósito bancario</span>
                        </div>
                    ) : (
                        <div className="precio-transferencia-placeholder"></div>
                    )}
                </div>
            </div>
        );
    };

    const handleAgregarAlCarrito = () => {
        // Validar si el producto tiene stock
        if (estado === 'sin-stock' || estado === 'inactivo') {
            showError('No se puede agregar al carrito un producto sin stock');
            return;
        }
        
        if (!mostrarControles) {
            setMostrarControles(true);
        } else {
            agregarAlCarrito(producto, cantidad);
            setMostrarControles(false);
            setCantidad(1);
            showSuccess(`${cantidad} ${cantidad === 1 ? 'unidad' : 'unidades'} de "${nombre}" agregada${cantidad === 1 ? '' : 's'} al carrito`);
        }
    };

    const handleSumar = () => setCantidad(cantidad + 1);
    const handleRestar = () => setCantidad(cantidad > 1 ? cantidad - 1 : 1);
    const handleAbrirModal = () => navigate(`/productos/${id}`);
    const handleCerrarModal = () => setModalAbierto(false);

    const handleEditar = () => {
        setProductoEditar(producto);
        setModalEditar(true);
    };
    
    const handleEliminar = () => {
        setModalEliminar(true);
    };
    
    const handleEliminado = () => {
        setModalEliminar(false);
    };

    return (
        <>
        <div className="producto-card minimal">
            <div className="producto-imagen-container" onClick={handleAbrirModal} style={{ cursor: 'pointer' }}>
                {!imagenCargada && getImagenPrincipal() && <div className="skeleton-loader" />}
                {getImagenPrincipal() ? (
                    <img 
                        className={`producto-imagen ${imagenCargada ? 'loaded' : ''}`}
                        src={getImagenPrincipal()} 
                        alt={nombre}
                        loading="lazy"
                        srcSet={`${getImagenPrincipal()} 1x`}
                        sizes="(max-width: 480px) 100vw, (max-width: 768px) 50vw, 33vw"
                        onLoad={() => setImagenCargada(true)}
                        onError={(e) => {
                            console.error('ProductoCard - Error al cargar imagen:', nombre, e.target.src);
                        }}
                    />
                ) : (
                    <div className="producto-sin-imagen">
                        <span>Sin imagen</span>
                    </div>
                )}
                {/* Estado visual del producto */}
                {estado === 'stock-bajo' && (
                    <span className="stock-bajo" role="status">Stock Bajo</span>
                )}
                {estado === 'sin-stock' && (
                    <span className="sin-stock" role="status">Sin Stock</span>
                )}
                {estado === 'inactivo' && (
                    <span className="sin-stock" role="status">Sin Stock</span>
                )}
                
                {/* Badge de producto destacado */}
                {destacado && (
                    <span className="destacado-badge" role="status">
                        <span className="destacado-icon">⭐</span>
                        Destacado
                    </span>
                )}
            </div>
            <div className="producto-info minimal">
                <div className="producto-nombre minimal line-clamp-2" onClick={handleAbrirModal} style={{ cursor: 'pointer' }}>{nombre}</div>
                <div className="producto-categoria minimal">
                    <Tag color="primary">{getCategoriaNombre(categoriaId)}</Tag>
                </div>
                {adicional && (
                    <div className="producto-adicional minimal">
                        <span className="adicional-text">{adicional}</span>
                    </div>
                )}
                {renderPrecios()}
                <div className="producto-agregar minimal">
                    {!mostrarControles ? (
                        <button 
                            className="btn-agregar-carrito" 
                            onClick={handleAgregarAlCarrito}
                            disabled={estado === 'sin-stock' || estado === 'inactivo'}
                            style={{ 
                                opacity: (estado === 'sin-stock' || estado === 'inactivo') ? 0.5 : 1,
                                cursor: (estado === 'sin-stock' || estado === 'inactivo') ? 'not-allowed' : 'pointer'
                            }}
                            aria-label="Agregar al carrito"
                        >
                            Agregar al carrito
                        </button>
                    ) : (
                        <div className="agregar-controles">
                            <button 
                                className="btn-menos" 
                                onClick={handleRestar}
                                disabled={estado === 'sin-stock' || estado === 'inactivo'}
                            >-</button>
                            <span className="cantidad">{cantidad}</span>
                            <button 
                                className="btn-mas" 
                                onClick={handleSumar}
                                disabled={estado === 'sin-stock' || estado === 'inactivo'}
                            >+</button>
                            <button 
                                className="btn-confirmar" 
                                onClick={handleAgregarAlCarrito}
                                disabled={estado === 'sin-stock' || estado === 'inactivo'}
                            >
                                Añadir
                            </button>
                        </div>
                    )}
                </div>
                {/* Acciones de admin */}
                {user?.rol_nombre === 'admin' && (
                    <div className="producto-actions minimal">
                        <Button color="secondary" size="sm" icon={<FaEdit />} onClick={handleEditar}>
                            Editar
                        </Button>
                        <Button color="danger" size="sm" icon={<FaTrash />} onClick={handleEliminar}>
                            Eliminar
                        </Button>
                    </div>
                )}
            </div>
        </div>
        {/* Modal de edición */}
        <FormModal 
            isOpen={modalEditar} 
            onClose={() => setModalEditar(false)}
            title="Editar Producto"
            formType="lg"
        >
            <FormProducto producto={productoEditar} onClose={() => setModalEditar(false)} />
        </FormModal>
        
        {/* Modal de confirmación de eliminación */}
        <EliminarProducto 
            isOpen={modalEliminar} 
            onClose={handleEliminado} 
            productoId={id} 
            productoNombre={nombre} 
        />
        </>
    );
});

ProductoCard.displayName = 'ProductoCard';

export default ProductoCard; 
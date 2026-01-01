import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProductos } from '../../context/ProductosContext';
import { useCategorias } from '../../context/CategoriasContext';
import { useCarrito } from '../../context/CarritoContext';
import { useToast } from '../../context/ToastContext';
import AgregarAlCarrito from '../../Components/UI/AgregarAlCarrito/AgregarAlCarrito';
import Button from '../../Components/UI/Button/Button';
import {
    PRODUCTO_PRECIO,
    PRODUCTO_PRECIO_OFERTA,
    PRODUCTO_PRECIO_TRANSFERENCIA
} from '../../constants/productos';
import { FaArrowLeft } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import EliminarProducto from '../../Components/Productos/EliminarProducto';
import FormProducto from '../../Components/Productos/FormProducto';
import Modal from '../../Components/UI/Modal/Modal';
import FormModal from '../../Components/UI/Modal/FormModal';
import './ProductoDetalle.css';
import Galeria from '../../Components/ProductoDetalle/Galeria/Galeria';
import Precios from '../../Components/ProductoDetalle/Precios/Precios';
import AdminActions from '../../Components/ProductoDetalle/AdminActions/AdminActions';
import Tag from '../../Components/UI/Tag/Tag';
import ProductoCard from '../../Components/Catalogo/ProductoCard/ProductoCard';
import ProductoCarousel from '../../Components/Catalogo/ProductoCarousel/ProductoCarousel';

import { buildImageUrl } from '../../config/api';

const ProductoDetalle = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { productos, productosAll } = useProductos();
    const { categorias } = useCategorias();
    const { agregarAlCarrito } = useCarrito();
    const { showError } = useToast();
    const { user } = useAuth();
    
    const [producto, setProducto] = useState(null);
    const [loading, setLoading] = useState(true);
    const [modalEditar, setModalEditar] = useState(false);
    const [modalEliminar, setModalEliminar] = useState(false);
    const [imagenActual, setImagenActual] = useState(0);

    useEffect(() => {
        const productoEncontrado = productos.find(p => p.id === parseInt(id));
        if (productoEncontrado) {
            setProducto(productoEncontrado);
        } else {
            showError('Producto no encontrado');
            navigate('/productos');
        }
        setLoading(false);
    }, [id, productos, navigate, showError]);

    // Registrar producto visto recientemente en localStorage
    useEffect(() => {
        if (!producto?.id) return;
        try {
            const key = 'vistos_recientes';
            const raw = localStorage.getItem(key);
            const prev = Array.isArray(JSON.parse(raw)) ? JSON.parse(raw) : [];
            const sinActual = prev.filter((pid) => pid !== producto.id);
            const next = [producto.id, ...sinActual].slice(0, 10);
            localStorage.setItem(key, JSON.stringify(next));
        } catch (_) {
            // noop
        }
    }, [producto?.id]);

    // Función para obtener la imagen principal
    const getImagenPrincipal = () => {
        if (producto?.imagenes && producto.imagenes.length > 0) {
            const ruta = producto.imagenes[imagenActual]?.ruta || producto.imagenes[0].ruta;
            return buildImageUrl(ruta);
        }
        return null;
    };

    // Función para obtener el nombre de la categoría
    const getCategoriaNombre = (categoriaId) => {
        const categoria = categorias.find(cat => cat.id === categoriaId);
        return categoria ? categoria.nombre : 'Sin categoría';
    };

    // Función para formatear el estado del producto
    const getEstadoFormateado = (estado) => {
        switch (estado) {
            case 'sin-stock':
            case 'inactivo':
                return 'Sin Stock';
            case 'activo':
                return 'Disponible';
            case 'stock-bajo':
                return 'Stock Bajo';
            default:
                return estado;
        }
    };

    // Función para renderizar los precios
    const renderPrecios = () => {
        if (!producto) return null;

        const {
            [PRODUCTO_PRECIO]: precio,
            [PRODUCTO_PRECIO_OFERTA]: precioOferta,
            [PRODUCTO_PRECIO_TRANSFERENCIA]: precioTransferencia
        } = producto;

        const tieneOferta = precioOferta && precioOferta > 0;
        const tieneTransferencia = precioTransferencia && precioTransferencia > 0;

        return (
            <div className="pd-precios">
                {tieneOferta ? (
                    <div className="pd-precio-oferta">
                        <span className="pd-precio-original tachado">$ {precio.toLocaleString()}</span>
                        <span className="pd-precio-actual">$ {precioOferta.toLocaleString()}</span>
                    </div>
                ) : (
                    <div className="pd-precio-normal">
                        <span className="pd-precio-actual">$ {precio.toLocaleString()}</span>
                    </div>
                )}
                {tieneTransferencia && (
                    <div className="pd-precio-transferencia">
                        <span className="pd-transferencia-texto">Abonando por transferencia $ {precioTransferencia.toLocaleString()}</span>
                    </div>
                )}
            </div>
        );
    };

    const handleAgregarAlCarrito = (producto, cantidad) => {
        agregarAlCarrito(producto, cantidad);
    };

    const handleEditar = () => {
        setModalEditar(true);
    };
    
    const handleEliminar = () => {
        setModalEliminar(true);
    };

    if (loading) {
        return (
            <div className="producto-detalle">
                <div className="skeleton-detalle">
                    <div className="skeleton-box skeleton-img-lg" />
                    <div>
                        <div className="skeleton-box skeleton-line" />
                        <div className="skeleton-box skeleton-line" />
                        <div className="skeleton-box skeleton-line" />
                        <div className="skeleton-box skeleton-line" />
                        <div className="skeleton-box skeleton-line" />
                    </div>
                </div>
            </div>
        );
    }

    if (!producto) {
        return (
            <div className="producto-detalle-error">
                <h2>Producto no encontrado</h2>
                <Button onClick={() => navigate('/productos')}>
                    Volver al catálogo
                </Button>
            </div>
        );
    }

    const {
        nombre,
        descripcion,
        categoria_id,
        estado,
        imagenes = []
    } = producto;

    return (
        <div className="producto-detalle">
            {/* Breadcrumb */}
            <div className="breadcrumb" role="navigation" aria-label="Breadcrumb">
                <Button 
                    variant="outline" 
                    size="small" 
                    onClick={() => navigate(-1)}
                    icon={<FaArrowLeft />}
                >
                    Volver
                </Button>
                <span className="breadcrumb-separator">/</span>
                <span className="breadcrumb-categoria">{getCategoriaNombre(categoria_id)}</span>
                <span className="breadcrumb-separator">/</span>
                <span className="breadcrumb-producto">{nombre}</span>
            </div>

            <div className="producto-detalle-content">
                {/* Galería de imágenes */}
                <Galeria
                  imagenPrincipal={getImagenPrincipal()}
                  imagenes={imagenes}
                  nombre={nombre}
                  estado={estado}
                  imagenActual={imagenActual}
                  setImagenActual={setImagenActual}
                />

                {/* Información del producto */}
                <div className="producto-detalle-info">
                    <div className="producto-detalle-header">
                        <h1 className="producto-detalle-titulo">{nombre}</h1>
                        <div className="producto-detalle-categoria"><Tag color="primary">{getCategoriaNombre(categoria_id)}</Tag></div>
                    </div>

                    <div className="producto-detalle-panel">
                        <div className="producto-detalle-precios">
                            <Precios producto={producto} />
                        </div>

                        <div className="producto-detalle-acciones acciones-grid">
                            <AgregarAlCarrito
                                producto={producto}
                                onAgregar={handleAgregarAlCarrito}
                                disabled={estado === 'sin-stock' || estado === 'inactivo'}
                            />
                        </div>
                    </div>

                    {descripcion && (
                        <div className="producto-detalle-panel">
                            <div className="producto-detalle-descripcion">
                                <h3>Descripción</h3>
                                <p>{descripcion}</p>
                            </div>
                        </div>
                    )}

                    {/* Características */}
                    <div className="producto-detalle-panel">
                        <div className="producto-detalle-caracteristicas">
                            <h3>Características</h3>
                            <dl className="caracteristicas-grid">
                                <div className="caracteristica-row">
                                    <dt>Categoría</dt>
                                    <dd>{getCategoriaNombre(categoria_id)}</dd>
                                </div>
                                <div className="caracteristica-row">
                                    <dt>Estado</dt>
                                    <dd><Tag color={estado === 'sin-stock' || estado === 'inactivo' ? 'danger' : 'success'}>{getEstadoFormateado(estado)}</Tag></dd>
                                </div>
                            </dl>
                        </div>
                    </div>



                    {/* Acciones de admin */}
                    <AdminActions isAdmin={user?.rol_nombre === 'admin'} onEditar={handleEditar} onEliminar={handleEliminar} />
                </div>
            </div>

            {/* Productos relacionados como carrusel */}
            {Array.isArray(productosAll) && productosAll.length > 0 && (
                <div className="producto-relacionados">
                    <ProductoCarousel
                      titulo="También te puede interesar"
                      productos={productosAll.filter(p => p.id !== producto.id && p.categoria_id === categoria_id)}
                    />
                </div>
            )}

            {/* Vistos recientemente */}
            {Array.isArray(productosAll) && (() => {
                try {
                    const ids = JSON.parse(localStorage.getItem('vistos_recientes') || '[]');
                    const order = new Map(ids.map((pid, idx) => [pid, idx]));
                    const items = productosAll
                        .filter(p => p.id !== producto.id && order.has(p.id))
                        .sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0))
                        .slice(0, 10);
                    if (items.length === 0) return null;
                    return (
                        <div className="producto-relacionados">
                            <ProductoCarousel titulo="Vistos recientemente" productos={items} />
                        </div>
                    );
                } catch (_) {
                    return null;
                }
            })()}

            {/* Modal de edición */}
            <FormModal 
                isOpen={modalEditar} 
                onClose={() => setModalEditar(false)}
                title="Editar Producto"
                formType="lg"
            >
                <FormProducto producto={producto} onClose={() => setModalEditar(false)} />
            </FormModal>
            
            {/* Modal de confirmación de eliminación */}
            <EliminarProducto 
                isOpen={modalEliminar} 
                onClose={() => setModalEliminar(false)} 
                productoId={producto.id} 
                productoNombre={producto.nombre} 
            />
        </div>
    );
};

export default ProductoDetalle; 
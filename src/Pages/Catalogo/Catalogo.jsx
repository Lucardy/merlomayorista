import React, { useState, useEffect } from 'react';
import { useProductos } from '../../context/ProductosContext';
import { useCategorias } from '../../context/CategoriasContext';
import { useToast } from '../../context/ToastContext';
import ProductosLista from '../../Components/Catalogo/ProductosLista/ProductosLista';
import FiltrosProductos from '../../Components/Catalogo/Filtros/FiltrosProductos';
import EstadoCatalogo from '../../Components/Catalogo/Estados/EstadoCatalogo';
import PaginacionCatalogo from '../../Components/Catalogo/Paginacion/PaginacionCatalogo';
import FormCategoria from '../../Components/Categorias/FormCategoria';
import EliminarCategoriaModal from '../../Components/Categorias/EliminarCategoriaModal';
import { FaPlus } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { categoriasService } from '../../services/api';
import Button from '../../Components/UI/Button/Button';
import Modal from '../../Components/UI/Modal/Modal';
import FormModal from '../../Components/UI/Modal/FormModal';
import CatalogoHeader from '../../Components/Catalogo/CatalogoHeader/CatalogoHeader';
import CategoriasBar from '../../Components/Catalogo/CategoriasBar/CategoriasBar';
import Chips from '../../Components/UI/Chips/Chips';
import CrearProducto from '../../Components/Productos/CrearProducto';
import ImportProductosPorCategoria from '../../Components/Admin/ImportProductos/ImportProductosPorCategoria';
import ImportProductosConEstructura from '../../Components/Admin/ImportProductos/ImportProductosConEstructura';
import ImagenesProductos from '../../Components/Admin/ImagenesProductos/ImagenesProductos';
import './Catalogo.css';

const Catalogo = () => {
    const {
        productos,
        loading,
        error: productosError,
        paginaActual,
        totalPaginas,
        categoriasSeleccionadas,
        setCategoriasSeleccionadas,
        setPaginaActual,
        fetchProductos
    } = useProductos();

    const { categorias, refetchCategorias, agregarCategoria } = useCategorias();
    const { showSuccess, showError } = useToast();
    const [mostrarFiltros, setMostrarFiltros] = useState(false);
    const [mostrarFormCategoria, setMostrarFormCategoria] = useState(false);
    const [errorCategoria, setErrorCategoria] = useState(null);
    const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
    const [modalEliminarCategoria, setModalEliminarCategoria] = useState(false);
    const [categoriaAEliminar, setCategoriaAEliminar] = useState(null);
    const { isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [mostrarFormProducto, setMostrarFormProducto] = useState(false);
    const [mostrarImportarExcel, setMostrarImportarExcel] = useState(false);
    const [mostrarImportarConRubros, setMostrarImportarConRubros] = useState(false);
    const [mostrarGestionImagenes, setMostrarGestionImagenes] = useState(false);

    // Detectar cambios en el tamaño de la ventana
    useEffect(() => {
        const handleResize = () => {
            const mobile = window.innerWidth <= 768;
            setIsMobile(mobile);
            // En pantallas grandes, siempre mostrar filtros
            if (!mobile) {
                setMostrarFiltros(true);
            }
        };

        // Establecer estado inicial
        handleResize();

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Cerrar filtros al cambiar de página en móvil
    useEffect(() => {
        if (isMobile) {
            setMostrarFiltros(false);
        }
    }, [paginaActual, isMobile]);

    const toggleFiltros = () => {
        setMostrarFiltros(!mostrarFiltros);
    };

    const handleCambiarPagina = (nuevaPagina) => {
        setPaginaActual(nuevaPagina);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleRecargar = () => {
        fetchProductos();
    };

    const handleCrearCategoria = async (formData) => {
        try {
            const response = await categoriasService.crear(formData);
            
            if (response.data.success) {
                setMostrarFormCategoria(false);
                setErrorCategoria(null);
                
                // Agregar la nueva categoría al contexto inmediatamente
                if (response.data.data) {
                    agregarCategoria(response.data.data);
                    // Mostrar notificación de éxito
                    showSuccess(`Categoría "${response.data.data.nombre}" creada exitosamente`);
                }
                
                // Actualizar los productos para reflejar la nueva categoría
                await fetchProductos();
            } else {
                const errorMessage = response.data.message || 'Error al crear la categoría';
                setErrorCategoria(errorMessage);
                showError(errorMessage);
            }
        } catch (err) {
            const errorMessage = 'Error al crear la categoría';
            setErrorCategoria(errorMessage);
            showError(errorMessage);
            console.error('Error:', err);
        }
    };

    const handleEliminarCategoria = (categoriaId, categoriaNombre) => {
        setCategoriaAEliminar({ id: categoriaId, nombre: categoriaNombre });
        setModalEliminarCategoria(true);
    };

    const handleCerrarModalEliminar = () => {
        setModalEliminarCategoria(false);
        setCategoriaAEliminar(null);
    };

    const handleCategoriaEliminada = async () => {
        if (categoriaAEliminar) {
            // Actualizar los productos después de eliminar la categoría
            await fetchProductos();
        }
        handleCerrarModalEliminar();
    };

    const renderContenido = () => {
        if (loading) {
            return <ProductosLista productos={[]} isLoading />;
        }

        if (productosError) {
            return (
                <EstadoCatalogo 
                    tipo="error" 
                    mensaje={productosError}
                    onRetry={handleRecargar}
                />
            );
        }

        if (!productos.length) {
            return <EstadoCatalogo tipo="vacio" mensaje="No se encontraron productos" />;
        }

        return <ProductosLista productos={productos} />;
    };

    const chipsSeleccionadas = categorias
        .filter(c => categoriasSeleccionadas.includes(String(c.id)))
        .map(c => ({ value: String(c.id), label: c.nombre }));

    const handleRemoveChip = (value) => {
        setCategoriasSeleccionadas(categoriasSeleccionadas.filter(id => id !== value));
    };

    return (
        <div className="catalogo-page">
            <CatalogoHeader
              isAuthenticated={isAuthenticated}
              isMobile={isMobile}
              mostrarFiltros={mostrarFiltros}
              onToggleFiltros={toggleFiltros}
              onOpenCrearProducto={() => setMostrarFormProducto(true)}
              onOpenCrearCategoria={() => setMostrarFormCategoria(true)}
              onOpenImportarExcel={() => setMostrarImportarExcel(true)}
              onOpenImportarConRubros={() => setMostrarImportarConRubros(true)}
              onOpenGestionImagenes={() => setMostrarGestionImagenes(true)}
            />

            <Chips items={chipsSeleccionadas} onRemove={handleRemoveChip} />

            <CategoriasBar isMobile={isMobile} />

            <FormModal 
                isOpen={mostrarFormCategoria} 
                onClose={() => { setMostrarFormCategoria(false); setErrorCategoria(null); }}
                title="Crear Nueva Categoría"
                formType="sm"
            >
                {errorCategoria && (
                    <div className="error-message">{errorCategoria}</div>
                )}
                <FormCategoria
                    onSubmit={handleCrearCategoria}
                    onCancel={() => {
                        setMostrarFormCategoria(false);
                        setErrorCategoria(null);
                    }}
                />
            </FormModal>

            <FormModal 
                isOpen={mostrarFormProducto} 
                onClose={() => setMostrarFormProducto(false)}
                title="Crear Nuevo Producto"
                formType="lg"
            >
                <CrearProducto
                    onClose={() => {
                        setMostrarFormProducto(false);
                        fetchProductos();
                    }}
                />
            </FormModal>

            <Modal 
                isOpen={mostrarImportarExcel} 
                onClose={() => setMostrarImportarExcel(false)}
                title="Importar Productos por Rubro"
                size="lg"
            >
                <ImportProductosPorCategoria 
                    onClose={() => setMostrarImportarExcel(false)} 
                    onImportSuccess={fetchProductos}
                />
            </Modal>

            <Modal 
                isOpen={mostrarImportarConRubros} 
                onClose={() => setMostrarImportarConRubros(false)}
                title="Importar Estructura Completa del Catálogo"
                size="xl"
            >
                <ImportProductosConEstructura />
            </Modal>

            <Modal 
                isOpen={mostrarGestionImagenes} 
                onClose={() => setMostrarGestionImagenes(false)}
                title="Gestión de Imágenes de Productos"
                size="lg"
            >
                <ImagenesProductos />
            </Modal>

            <div className="catalogo-container">
                <aside 
                    className={`filtros-sidebar ${mostrarFiltros || !isMobile ? 'active' : ''}`}
                    aria-hidden={!mostrarFiltros && isMobile}
                >
                    <FiltrosProductos 
                        onClose={() => setMostrarFiltros(false)}
                        isMobile={isMobile}
                        onEliminarCategoria={handleEliminarCategoria}
                    />
                </aside>

                <main className="productos-grid">
                    {renderContenido()}
                </main>
            </div>

            {totalPaginas > 1 && (
                <PaginacionCatalogo
                    paginaActual={paginaActual}
                    totalPaginas={totalPaginas}
                    onCambiarPagina={handleCambiarPagina}
                />
            )}

            {/* Modal de confirmación de eliminación de categoría */}
            <EliminarCategoriaModal
                isOpen={modalEliminarCategoria}
                onClose={handleCerrarModalEliminar}
                onConfirm={handleCategoriaEliminada}
                categoria={categoriaAEliminar}
            />
        </div>
    );
};

export default Catalogo; 
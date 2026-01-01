import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useCategorias } from '../../../context/CategoriasContext';
import { useProductos } from '../../../context/ProductosContext';
import { FaTimes, FaChevronDown, FaChevronUp } from 'react-icons/fa';
import './CategoriasBar.css';

const CategoriasBar = ({ isMobile }) => {
    const { categorias } = useCategorias();
    const { 
        categoriasSeleccionadas, 
        setCategoriasSeleccionadas,
        categoryCounts,
        setPaginaActual 
    } = useProductos();
    
    const [categoriaExpandida, setCategoriaExpandida] = useState(null);
    const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
    const [modalAbierto, setModalAbierto] = useState(false);
    const buttonRefs = useRef({});
    const dropdownRef = useRef(null);
    const modalRef = useRef(null);

    // Obtener categorías principales (sin parent_id)
    const categoriasPrincipales = categorias.filter(c => c.parent_id === null || c.parent_id === '');

    // Obtener subcategorías de una categoría
    const obtenerSubcategorias = (categoriaId) => {
        return categorias.filter(c => c.parent_id === categoriaId);
    };

    // Función para actualizar posición del dropdown
    const updateDropdownPosition = useCallback(() => {
        if (categoriaExpandida && isMobile) {
            const button = buttonRefs.current[categoriaExpandida];
            if (button) {
                const rect = button.getBoundingClientRect();
                const dropdownWidth = 280; // min-width del dropdown
                const viewportWidth = window.innerWidth;
                
                let left = rect.left + (rect.width / 2) - (dropdownWidth / 2);
                
                // Asegurarse de que no se salga del viewport
                if (left < 10) {
                    left = 10;
                } else if (left + dropdownWidth > viewportWidth - 10) {
                    left = viewportWidth - dropdownWidth - 10;
                }
                
                setDropdownPosition({
                    top: rect.bottom + 8,
                    left: left
                });
            }
        }
    }, [categoriaExpandida, isMobile]);

    // Actualizar posición del dropdown
    useEffect(() => {
        updateDropdownPosition();
    }, [updateDropdownPosition]);

    // Actualizar posición durante scroll y resize
    useEffect(() => {
        if (categoriaExpandida && isMobile) {
            window.addEventListener('scroll', updateDropdownPosition, true);
            window.addEventListener('resize', updateDropdownPosition);
            
            return () => {
                window.removeEventListener('scroll', updateDropdownPosition, true);
                window.removeEventListener('resize', updateDropdownPosition);
            };
        }
    }, [categoriaExpandida, isMobile, updateDropdownPosition]);

    // Cerrar dropdown al hacer click fuera
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (categoriaExpandida && dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                const button = buttonRefs.current[categoriaExpandida];
                if (button && !button.contains(event.target)) {
                    setCategoriaExpandida(null);
                }
            }
        };

        if (categoriaExpandida) {
            document.addEventListener('mousedown', handleClickOutside);
            document.addEventListener('touchstart', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('touchstart', handleClickOutside);
        };
    }, [categoriaExpandida]);

    // Manejar click en categoría principal
    const handleCategoriaClick = (categoriaId, e) => {
        e.stopPropagation();
        const subcategorias = obtenerSubcategorias(categoriaId);
        
        // Si tiene subcategorías, solo expandir/colapsar (no filtrar)
        if (subcategorias.length > 0) {
            setCategoriaExpandida(categoriaExpandida === categoriaId ? null : categoriaId);
        } else {
            // Si no tiene subcategorías, filtrar directamente
            toggleCategoria(categoriaId);
        }
    };

    // Manejar click en subcategoría
    const handleSubcategoriaClick = (subcategoriaId, e) => {
        e.stopPropagation();
        toggleCategoria(subcategoriaId);
        // No cerrar el acordeón para permitir seleccionar múltiples subcategorías
    };

    // Toggle de selección de categoría
    const toggleCategoria = (categoriaId) => {
        const idStr = String(categoriaId);
        const estaSeleccionada = categoriasSeleccionadas.includes(idStr);
        
        if (estaSeleccionada) {
            setCategoriasSeleccionadas(categoriasSeleccionadas.filter(id => id !== idStr));
        } else {
            setCategoriasSeleccionadas([...categoriasSeleccionadas, idStr]);
        }
        
        // Volver a la primera página al cambiar filtros
        setPaginaActual(1);
    };

    // Verificar si una categoría está seleccionada
    const estaSeleccionada = (categoriaId) => {
        return categoriasSeleccionadas.includes(String(categoriaId));
    };

    // Cerrar modal al hacer click fuera
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (modalAbierto && modalRef.current && !modalRef.current.contains(event.target)) {
                // Verificar si el click fue en el botón de abrir modal
                const botonAbrir = document.querySelector('.btn-abrir-categorias');
                if (botonAbrir && botonAbrir.contains(event.target)) {
                    return;
                }
                setModalAbierto(false);
            }
        };

        if (modalAbierto) {
            document.addEventListener('mousedown', handleClickOutside);
            document.addEventListener('touchstart', handleClickOutside);
            // Prevenir scroll del body cuando el modal está abierto
            document.body.style.overflow = 'hidden';
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('touchstart', handleClickOutside);
            document.body.style.overflow = '';
        };
    }, [modalAbierto]);

    // Manejar toggle de categoría en modal
    const handleToggleCategoriaModal = (categoriaId) => {
        const subcategorias = obtenerSubcategorias(categoriaId);
        
        // Siempre hacer toggle de la categoría (seleccionar/deseleccionar)
        toggleCategoria(categoriaId);
        
        // Si tiene subcategorías, también expandir/colapsar el acordeón
        if (subcategorias.length > 0) {
            setCategoriaExpandida(categoriaExpandida === categoriaId ? null : categoriaId);
        }
    };

    if (!isMobile || categoriasPrincipales.length === 0) {
        return null;
    }

    return (
        <>
            {/* Botón flotante para abrir categorías */}
            <button
                className="btn-abrir-categorias"
                onClick={() => setModalAbierto(true)}
                aria-label="Abrir categorías"
            >
                <span className="btn-categorias-texto">Categorías</span>
                {categoriasSeleccionadas.length > 0 && (
                    <span className="btn-categorias-badge">
                        {categoriasSeleccionadas.length}
                    </span>
                )}
            </button>

            {/* Modal de categorías */}
            <div className={`categorias-modal-overlay ${modalAbierto ? 'abierto' : ''}`}>
                <div ref={modalRef} className="categorias-modal">
                    <div className="categorias-modal-header">
                        <h2>Seleccionar Categorías</h2>
                        <button
                            className="btn-cerrar-modal"
                            onClick={() => setModalAbierto(false)}
                            aria-label="Cerrar categorías"
                        >
                            <FaTimes />
                        </button>
                    </div>

                    <div className="categorias-modal-content">
                        {categoriasPrincipales.map((categoria) => {
                            const subcategorias = obtenerSubcategorias(categoria.id);
                            const tieneSubcategorias = subcategorias.length > 0;
                            const estaExpandida = categoriaExpandida === categoria.id;
                            const seleccionada = estaSeleccionada(categoria.id);
                            
                            return (
                                <div key={categoria.id} className="categoria-item-modal">
                                    <button
                                        className={`categoria-btn-modal ${seleccionada ? 'seleccionada' : ''}`}
                                        onClick={() => handleToggleCategoriaModal(categoria.id)}
                                        aria-expanded={estaExpandida}
                                    >
                                        <div className="categoria-btn-content">
                                            <span className="categoria-nombre-modal">{categoria.nombre}</span>
                                            {categoryCounts?.[categoria.id] > 0 && (
                                                <span className="categoria-count-modal">
                                                    {categoryCounts[categoria.id]}
                                                </span>
                                            )}
                                        </div>
                                        {tieneSubcategorias && (
                                            <span className="categoria-arrow-modal">
                                                {estaExpandida ? <FaChevronUp /> : <FaChevronDown />}
                                            </span>
                                        )}
                                    </button>

                                    {/* Subcategorías expandidas */}
                                    {estaExpandida && tieneSubcategorias && (
                                        <div className="subcategorias-container-modal">
                                            {subcategorias.map((subcategoria) => {
                                                const subSeleccionada = estaSeleccionada(subcategoria.id);
                                                return (
                                                    <button
                                                        key={subcategoria.id}
                                                        className={`subcategoria-btn-modal ${subSeleccionada ? 'seleccionada' : ''}`}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            toggleCategoria(subcategoria.id);
                                                        }}
                                                    >
                                                        <span className="subcategoria-nombre-modal">{subcategoria.nombre}</span>
                                                        {categoryCounts?.[subcategoria.id] > 0 && (
                                                            <span className="subcategoria-count-modal">
                                                                {categoryCounts[subcategoria.id]}
                                                            </span>
                                                        )}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    <div className="categorias-modal-footer">
                        <button
                            className="btn-aplicar-categorias"
                            onClick={() => setModalAbierto(false)}
                        >
                            Aplicar
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
};

export default CategoriasBar;


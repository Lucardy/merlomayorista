import React, { useState, useEffect } from 'react';
import { useCategorias } from '../../../context/CategoriasContext';
import { useProductos } from '../../../context/ProductosContext';
import { useAuth } from '../../../context/AuthContext';
import Buscador from '../../UI/Buscador/Buscador';
import { FaTrash, FaTimes } from 'react-icons/fa';
import './FiltrosProductos.css';

const FiltrosProductos = ({ onClose, isMobile, onEliminarCategoria }) => {
    const { categorias, loading: loadingCategorias, error: errorCategorias, refetchCategorias } = useCategorias();
    const { 
        ordenarPor,
        setOrdenarPor,
        setTerminoBusqueda,
        setRangoPrecios,
        setCategoriasSeleccionadas,
        fetchProductos,
        incluirSubcategorias,
        setIncluirSubcategorias,
        categoryCounts
    } = useProductos();
    const { isAuthenticated } = useAuth();
    
    const [precioMin, setPrecioMin] = useState('');
    const [precioMax, setPrecioMax] = useState('');
    const [categoriasMultiples, setCategoriasMultiples] = useState([]);
    const [mostrarSubcategorias, setMostrarSubcategorias] = useState({});

    const categoriasPorPadre = (parentId = null) => {
        const pid = parentId === null ? null : Number(parentId);
        return categorias.filter(c => (c.parent_id ?? null) === pid);
    };

    // Render recursivo hasta 3 niveles
    const CategoriaNode = ({ categoria, nivel = 1 }) => {
        const id = categoria.id;
        const hijos = categoriasPorPadre(id);
        const canRenderChildren = nivel < 3 && hijos.length > 0;

        return (
            <div className={nivel === 1 ? 'categoria-item' : 'subcategoria-item'}>
                <div className="categoria-row">
                    <label className="categoria-checkbox" title={categoria.nombre}>
                        <input
                            type="checkbox"
                            value={id}
                            checked={categoriasMultiples.includes(id.toString())}
                            onChange={handleCategoriaChange}
                            aria-label={`Filtrar por ${categoria.nombre}`}
                        />
                        <span className="custom-checkbox" />
                        <span className="label-text">{categoria.nombre}</span>
                    </label>
                    <span className="count-pill">{categoryCounts?.[id] ?? 0}</span>
                    {canRenderChildren && (
                        <button
                            type="button"
                            className="btn-toggle-sub"
                            onClick={() => toggleGrupo(id)}
                            aria-label="Mostrar subcategorías"
                        >
                            {mostrarSubcategorias[id] ? '-' : '+'}
                        </button>
                    )}
                    {isAuthenticated && (
                        <button
                            className="btn-eliminar-categoria"
                            onClick={() => handleEliminarCategoria(id, categoria.nombre)}
                            aria-label={`Eliminar categoría ${categoria.nombre}`}
                        >
                            <FaTrash />
                        </button>
                    )}
                </div>

                {canRenderChildren && mostrarSubcategorias[id] && (
                    <div className="subcategorias-lista">
                        {hijos.map((hijo) => (
                            <CategoriaNode key={hijo.id} categoria={hijo} nivel={nivel + 1} />)
                        )}
                    </div>
                )}
            </div>
        );
    };

    const toggleGrupo = (id) => {
        setMostrarSubcategorias(prev => ({ ...prev, [id]: !prev[id] }));
    };

    const expandirTodo = () => {
        const next = {};
        categoriasPorPadre(null).forEach(c => { next[c.id] = true; });
        setMostrarSubcategorias(next);
    };

    const colapsarTodo = () => {
        setMostrarSubcategorias({});
    };

    useEffect(() => {
        if (precioMin || precioMax) {
            setRangoPrecios({
                min: precioMin ? Number(precioMin) : null,
                max: precioMax ? Number(precioMax) : null
            });
        }
    }, [precioMin, precioMax, setRangoPrecios]);

    useEffect(() => {
        setCategoriasSeleccionadas(categoriasMultiples);
    }, [categoriasMultiples, setCategoriasSeleccionadas]);

    const handleCategoriaChange = (e) => {
        const categoriaId = e.target.value.toString();
        if (e.target.checked) {
            setCategoriasMultiples([...categoriasMultiples, categoriaId]);
        } else {
            setCategoriasMultiples(categoriasMultiples.filter(id => id !== categoriaId));
        }
    };

    const handleOrdenarChange = (e) => {
        setOrdenarPor(e.target.value);
    };

    const handleBuscar = (termino) => {
        setTerminoBusqueda(termino);
    };

    const handleLimpiarFiltros = () => {
        setPrecioMin('');
        setPrecioMax('');
        setCategoriasMultiples([]);
        setOrdenarPor('precio-asc');
        setTerminoBusqueda('');
        setIncluirSubcategorias(true);
    };

    const handleEliminarCategoria = (categoriaId, categoriaNombre) => {
        onEliminarCategoria(categoriaId, categoriaNombre);
    };

    if (loadingCategorias) {
        return <div className="filtros-loading">Cargando filtros...</div>;
    }

    if (errorCategorias) {
        return <div className="filtros-error">Error al cargar los filtros</div>;
    }

    return (
        <>
        <div className="filtros-productos">
            <div className="filtros-header">
                <h3>Filtros</h3>
                <div className="filtros-header-buttons">
                    <button 
                        className="btn-limpiar"
                        onClick={handleLimpiarFiltros}
                        aria-label="Limpiar todos los filtros"
                    >
                        Limpiar
                    </button>
                    {isMobile && onClose && (
                        <button 
                            className="btn-cerrar-filtros"
                            onClick={onClose}
                            aria-label="Cerrar filtros"
                        >
                            <FaTimes />
                        </button>
                    )}
                </div>
            </div>

            <Buscador 
                onSearch={handleBuscar}
                placeholder="Buscar productos..."
                className="filtros-buscador"
            />
            
            <div className="filtros-grupos">
                <div className="filtro-grupo">
                    <label>Rango de Precios:</label>
                    <div className="rango-precios">
                        <input
                            type="number"
                            placeholder="Mínimo"
                            value={precioMin}
                            onChange={(e) => setPrecioMin(e.target.value)}
                            min="0"
                            aria-label="Precio mínimo"
                        />
                        <span>-</span>
                        <input
                            type="number"
                            placeholder="Máximo"
                            value={precioMax}
                            onChange={(e) => setPrecioMax(e.target.value)}
                            min="0"
                            aria-label="Precio máximo"
                        />
                    </div>
                </div>

                <div className="filtro-grupo">
                    <label>Categorías:</label>
                    <div className="filtro-actions-inline">
                        <button type="button" className="btn-minimal" onClick={expandirTodo}>Expandir todo</button>
                        <button type="button" className="btn-minimal" onClick={colapsarTodo}>Colapsar todo</button>
                    </div>
                    <div className="categorias-lista">
                        {categoriasPorPadre(null).map((categoria) => (
                            <CategoriaNode key={categoria.id} categoria={categoria} nivel={1} />
                        ))}
                    </div>
                </div>

                <div className="filtro-grupo">
                    <label htmlFor="ordenar">Ordenar por:</label>
                    <select
                        id="ordenar"
                        value={ordenarPor}
                        onChange={handleOrdenarChange}
                        aria-label="Ordenar productos por"
                    >
                        <option value="precio-asc">Menor a Mayor</option>
                        <option value="precio-desc">Mayor a Menor</option>
                    </select>
                </div>

                <div className="filtro-grupo">
                    <label>Opciones:</label>
                    <label className="switch-inline">
                        <input
                            type="checkbox"
                            checked={incluirSubcategorias}
                            onChange={(e) => setIncluirSubcategorias(e.target.checked)}
                        />
                        <span>Incluir subcategorías</span>
                    </label>
                </div>
            </div>
        </div>
        </>
    );
};

export default FiltrosProductos; 
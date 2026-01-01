import React, { useState, useEffect, useMemo } from 'react';
import './ListaCategorias.css';
import FormCategoria from './FormCategoria';
import EditarCategoria from './EditarCategoria';
import EliminarCategoria from './EliminarCategoria';
import { categoriasService } from '../../services/api';

const ListaCategorias = () => {
    const [categorias, setCategorias] = useState([]);
    const [error, setError] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [categoriaEditando, setCategoriaEditando] = useState(null);

    const fetchCategorias = async () => {
        try {
            const response = await categoriasService.listar();
            if (response.data.success && response.data.data) {
                setCategorias(response.data.data);
            } else if (response.data.status === 'success' && response.data.data) {
                setCategorias(response.data.data);
            } else {
                setError(response.data.message || 'Error al cargar las categorías');
            }
        } catch (err) {
            setError('Error al cargar las categorías');
            console.error('Error completo:', err);
        }
    };

    useEffect(() => {
        fetchCategorias();
    }, []);

    const handleCrear = async (formData) => {
        try {
            const response = await categoriasService.crear(formData);
            if (response.data.status === 'success') {
                setShowForm(false);
                fetchCategorias();
            } else {
                setError(response.data.message || 'Error al crear la categoría');
            }
        } catch (err) {
            setError('Error al crear la categoría');
            console.error('Error:', err);
        }
    };

    const handleEditado = () => {
        setShowForm(false);
        setCategoriaEditando(null);
        fetchCategorias();
    };

    if (error) return <div className="error">{error}</div>;

    // Helpers para árbol y UI
    const categoriasPorPadre = (parentId = null) => {
        const pid = parentId === null ? null : Number(parentId);
        return categorias.filter(c => (c.parent_id ?? null) === pid);
    };

    const [mostrarHijos, setMostrarHijos] = useState({});
    const toggleNodo = (id) => setMostrarHijos(prev => ({ ...prev, [id]: !prev[id] }));

    const handleAgregarSub = (padre) => {
        setCategoriaEditando({ ...padre });
        setShowForm(true);
    };

    const ArbolNodo = ({ nodo, nivel = 1 }) => {
        const hijos = categoriasPorPadre(nodo.id);
        const puedeMostrarHijos = hijos.length > 0 && nivel < 3; // mantener 3 niveles en UI
        return (
            <div className={`categoria-card nivel-${nivel}`}>
                <div className="categoria-info">
                    <h3>{nodo.nombre}</h3>
                    {nodo.descripcion && (
                        <p className="descripcion">{nodo.descripcion}</p>
                    )}
                </div>
                <div className="categoria-actions">
                    <button
                        className="btn-secondary"
                        onClick={() => {
                            setCategoriaEditando(nodo);
                            setShowForm(true);
                        }}
                    >
                        Editar
                    </button>
                    <button
                        className="btn-primary"
                        onClick={() => handleAgregarSub(nodo)}
                    >
                        Agregar subcategoría
                    </button>
                    <EliminarCategoria
                        categoria={nodo}
                        onEliminado={fetchCategorias}
                        onError={setError}
                    />
                    {puedeMostrarHijos && (
                        <button
                            type="button"
                            className="btn-minimal"
                            onClick={() => toggleNodo(nodo.id)}
                            aria-label="Mostrar subcategorías"
                        >
                            {mostrarHijos[nodo.id] ? 'Colapsar' : 'Expandir'}
                        </button>
                    )}
                </div>

                {puedeMostrarHijos && mostrarHijos[nodo.id] && (
                    <div className={`nodo-hijos nivel-${nivel + 1}`}>
                        {hijos.map(h => (
                            <ArbolNodo key={h.id} nodo={h} nivel={nivel + 1} />
                        ))}
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="categorias-lista">
            <div className="categorias-header">
                <h2>Categorías</h2>
                <button 
                    className="btn-primary"
                    onClick={() => {
                        setCategoriaEditando(null);
                        setShowForm(true);
                    }}
                >
                    Nueva Categoría
                </button>
            </div>

            {showForm ? (
                categoriaEditando ? (
                    <EditarCategoria
                        categoria={categoriaEditando}
                        onEditado={handleEditado}
                        onError={setError}
                        onCancel={() => {
                            setShowForm(false);
                            setCategoriaEditando(null);
                        }}
                    />
                ) : (
                    <FormCategoria
                        onSubmit={handleCrear}
                        onCancel={() => setShowForm(false)}
                    />
                )
            ) : (
                <>
                    {categorias.length === 0 ? (
                        <p>No hay categorías disponibles</p>
                    ) : (
                        <div className="categorias-arbol">
                            {categoriasPorPadre(null).map(root => (
                                <ArbolNodo key={root.id} nodo={root} nivel={1} />
                            ))}
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default ListaCategorias; 
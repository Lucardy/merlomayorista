import React, { createContext, useState, useContext, useEffect } from 'react';
import { categoriasService } from '../services/api';
import { useQuery } from '@tanstack/react-query';

const CategoriasContext = createContext();

export const useCategorias = () => {
    const context = useContext(CategoriasContext);
    if (!context) {
        throw new Error('useCategorias debe ser usado dentro de un CategoriasProvider');
    }
    return context;
};

export const CategoriasProvider = ({ children }) => {
    const [categorias, setCategorias] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const { data, isLoading, isError, refetch } = useQuery({
        queryKey: ['categorias'],
        queryFn: async () => {
            const response = await categoriasService.listar();
            const payload = response.data?.data || response.data?.data || [];
            return payload;
        }
    });

    useEffect(() => setLoading(isLoading), [isLoading]);
    useEffect(() => { if (isError) setError('Error al cargar las categorías'); }, [isError]);
    useEffect(() => {
        if (Array.isArray(data)) {
            const normalizadas = data.map(c => ({
                ...c,
                id: typeof c.id === 'string' ? Number(c.id) : c.id,
                parent_id: c.parent_id === undefined || c.parent_id === null || c.parent_id === ''
                    ? null
                    : (typeof c.parent_id === 'string' ? Number(c.parent_id) : c.parent_id)
            }));
            setCategorias(normalizadas);
        }
    }, [data]);

    // Función para agregar una categoría a la lista
    const agregarCategoria = (nuevaCategoria) => {
        setCategorias(prev => [...prev, nuevaCategoria]);
    };

    // Función para actualizar una categoría en la lista
    const actualizarCategoria = (categoriaActualizada) => {
        setCategorias(prev => 
            prev.map(categoria => 
                categoria.id === categoriaActualizada.id ? categoriaActualizada : categoria
            )
        );
    };

    // Función para eliminar una categoría de la lista
    const eliminarCategoria = (categoriaId) => {
        setCategorias(prev => prev.filter(categoria => categoria.id !== categoriaId));
    };

    // React Query maneja la carga inicial

    const value = {
        categorias,
        loading,
        error,
        refetchCategorias: refetch,
        agregarCategoria,
        actualizarCategoria,
        eliminarCategoria
    };

    return (
        <CategoriasContext.Provider value={value}>
            {children}
        </CategoriasContext.Provider>
    );
};

export default CategoriasContext; 
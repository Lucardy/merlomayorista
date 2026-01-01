import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { productosService } from '../services/api';
import { useCategorias } from './CategoriasContext';
import { useQuery } from '@tanstack/react-query';
import {
    PRODUCTO_ID,
    PRODUCTO_NOMBRE,
    PRODUCTO_PRECIO,
    PRODUCTO_CATEGORIA_ID,
    PRODUCTO_ESTADO,
    ERROR_OBTENER_PRODUCTOS
} from '../constants/productos';

const ProductosContext = createContext();

export const useProductos = () => {
    const context = useContext(ProductosContext);
    if (!context) {
        throw new Error('useProductos debe ser usado dentro de un ProductosProvider');
    }
    return context;
};

export const ProductosProvider = ({ children }) => {
    const [productos, setProductos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [paginaActual, setPaginaActual] = useState(1);
    const [categoriasSeleccionadas, setCategoriasSeleccionadas] = useState([]);
    const [ordenarPor, setOrdenarPor] = useState('alfabetico');
    const [terminoBusqueda, setTerminoBusqueda] = useState('');
    const [rangoPrecios, setRangoPrecios] = useState({ min: null, max: null });
    const [incluirSubcategorias, setIncluirSubcategorias] = useState(true);
    const productosPorPagina = 12;

    // Obtener categorías para expandir filtros a subcategorías
    const { categorias } = useCategorias();

    const mapaHijosPorPadre = useMemo(() => {
        const mapa = new Map();
        categorias.forEach(cat => {
            const parentId = cat.parent_id ?? null;
            if (!mapa.has(parentId)) mapa.set(parentId, []);
            mapa.get(parentId).push(cat.id);
        });
        return mapa;
    }, [categorias]);

    const expandirCategoriasSeleccionadas = useMemo(() => {
        const resultado = new Set();
        const visitar = (id) => {
            if (resultado.has(id)) return;
            resultado.add(id);
            const hijos = mapaHijosPorPadre.get(id) || [];
            hijos.forEach(visitId => visitar(visitId));
        };
        categoriasSeleccionadas.forEach(idStr => {
            const id = parseInt(idStr);
            if (!Number.isNaN(id)) visitar(id);
        });
        return resultado;
    }, [categoriasSeleccionadas, mapaHijosPorPadre]);

    const { data, isLoading, isError, refetch } = useQuery({
        queryKey: ['productos'],
        queryFn: async () => {
            const response = await productosService.listar();
            return response.data?.data || [];
        }
    });

    useEffect(() => {
        setLoading(isLoading);
    }, [isLoading]);

    useEffect(() => {
        if (isError) setError(ERROR_OBTENER_PRODUCTOS);
    }, [isError]);

    useEffect(() => {
        if (Array.isArray(data)) setProductos(data);
    }, [data]);

    // Función para agregar un producto a la lista
    const agregarProducto = (nuevoProducto) => {
        setProductos(prev => [...prev, nuevoProducto]);
    };

    // Función para actualizar un producto en la lista
    const actualizarProducto = (productoActualizado) => {
        setProductos(prev => 
            prev.map(producto => 
                producto.id === productoActualizado.id ? productoActualizado : producto
            )
        );
    };

    // Función para eliminar un producto de la lista
    const eliminarProducto = (productoId) => {
        setProductos(prev => prev.filter(producto => producto.id !== productoId));
    };

    // React Query maneja carga inicial; exponemos un refetch manual

    // Filtrar, buscar y ordenar productos
    const productosFiltrados = productos
        .filter(producto => {
            // Filtrar por categorías múltiples
            const cumpleCategoria = categoriasSeleccionadas.length === 0 || (
                incluirSubcategorias
                    ? expandirCategoriasSeleccionadas.has(producto[PRODUCTO_CATEGORIA_ID])
                    : categoriasSeleccionadas.includes(String(producto[PRODUCTO_CATEGORIA_ID]))
            );
            
            // Filtrar por término de búsqueda
            const cumpleBusqueda = !terminoBusqueda || 
                producto[PRODUCTO_NOMBRE].toLowerCase().includes(terminoBusqueda.toLowerCase());

            // Filtrar por rango de precios
            const cumplePrecio = (!rangoPrecios.min || producto[PRODUCTO_PRECIO] >= rangoPrecios.min) &&
                               (!rangoPrecios.max || producto[PRODUCTO_PRECIO] <= rangoPrecios.max);

            return cumpleCategoria && cumpleBusqueda && cumplePrecio;
        })
        .sort((a, b) => {
            switch (ordenarPor) {
                case 'alfabetico':
                    return a[PRODUCTO_NOMBRE].localeCompare(b[PRODUCTO_NOMBRE], 'es', { sensitivity: 'base' });
                case 'precio-asc':
                    return a[PRODUCTO_PRECIO] - b[PRODUCTO_PRECIO];
                case 'precio-desc':
                    return b[PRODUCTO_PRECIO] - a[PRODUCTO_PRECIO];
                case 'popularidad':
                    return (b.popularidad || 0) - (a.popularidad || 0);
                case 'valoracion':
                    return (b.valoracion || 0) - (a.valoracion || 0);
                default:
                    return a[PRODUCTO_NOMBRE].localeCompare(b[PRODUCTO_NOMBRE], 'es', { sensitivity: 'base' });
            }
        });

    // Calcular paginación
    const totalPaginas = Math.ceil(productosFiltrados.length / productosPorPagina);
    const productosPaginados = productosFiltrados.slice(
        (paginaActual - 1) * productosPorPagina,
        paginaActual * productosPorPagina
    );

    // Conteo de productos por categoría (acumulado hacia arriba)
    const parentMap = useMemo(() => {
        const map = new Map();
        categorias.forEach(c => map.set(c.id, c.parent_id ?? null));
        return map;
    }, [categorias]);

    const categoryCounts = useMemo(() => {
        const counts = {};
        for (const prod of productos) {
            let current = prod[PRODUCTO_CATEGORIA_ID];
            const visited = new Set();
            while (current != null && !visited.has(current)) {
                counts[current] = (counts[current] || 0) + 1;
                visited.add(current);
                current = parentMap.get(current) ?? null;
            }
        }
        return counts;
    }, [productos, parentMap]);

    const value = {
        productos: productosPaginados,
        productosAll: productos,
        loading,
        error,
        paginaActual,
        totalPaginas,
        productosPorPagina,
        categoriasSeleccionadas,
        ordenarPor,
        terminoBusqueda,
        rangoPrecios,
        incluirSubcategorias,
        categoryCounts,
        hasMore: paginaActual < totalPaginas,
        fetchProductos: refetch,
        agregarProducto,
        actualizarProducto,
        eliminarProducto,
        setPaginaActual,
        setCategoriasSeleccionadas,
        setOrdenarPor,
        setTerminoBusqueda,
        setRangoPrecios,
        setIncluirSubcategorias
    };

    return (
        <ProductosContext.Provider value={value}>
            {children}
        </ProductosContext.Provider>
    );
};

export default ProductosContext; 
import React from 'react';
import { useCategorias } from '../../context/CategoriasContext';
import { useToast } from '../../context/ToastContext';
import { categoriasService } from '../../services/api';

const EliminarCategoria = ({ categoria, onEliminado, onError }) => {
    const { eliminarCategoria } = useCategorias();
    const { showSuccess, showError } = useToast();

    const handleEliminar = async () => {
        if (!window.confirm('¿Estás seguro de que deseas eliminar esta categoría?')) {
            return;
        }

        try {
            const response = await categoriasService.eliminar(categoria.id);
            if (response.data.status === 'success') {
                // Eliminar del contexto inmediatamente
                eliminarCategoria(categoria.id);
                showSuccess(`Categoría "${categoria.nombre}" eliminada exitosamente`);
                onEliminado();
            } else {
                const errorMessage = response.data.message || 'Error al eliminar la categoría';
                showError(errorMessage);
                onError(errorMessage);
            }
        } catch (err) {
            const errorMessage = 'Error al eliminar la categoría';
            showError(errorMessage);
            onError(errorMessage);
            console.error('Error:', err);
        }
    };

    return (
        <button
            className="btn-danger"
            onClick={handleEliminar}
        >
            Eliminar
        </button>
    );
};

export default EliminarCategoria; 
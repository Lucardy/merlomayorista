import React from 'react';
import { categoriasService } from '../../services/api';
import FormCategoria from './FormCategoria';

const EditarCategoria = ({ categoria, onEditado, onError, onCancel }) => {
    const handleEditar = async (formData) => {
        try {
            const response = await categoriasService.actualizar(categoria.id, formData);
            if (response.data.status === 'success') {
                onEditado();
            } else {
                onError(response.data.message || 'Error al actualizar la categoría');
            }
        } catch (err) {
            onError('Error al actualizar la categoría');
            console.error('Error:', err);
        }
    };

    return (
        <FormCategoria
            categoria={categoria}
            onSubmit={handleEditar}
            onCancel={onCancel}
        />
    );
};

export default EditarCategoria; 
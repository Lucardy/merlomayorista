import React, { useState } from 'react';
import { useCategorias } from '../../context/CategoriasContext';
import { useToast } from '../../context/ToastContext';
import { categoriasService } from '../../services/api';
import Modal from '../UI/Modal/Modal';
import Button from '../UI/Button/Button';

const EliminarCategoriaModal = ({ isOpen, onClose, categoria, onConfirm }) => {
    const { eliminarCategoria } = useCategorias();
    const { showSuccess, showError } = useToast();
    const [loading, setLoading] = useState(false);

    const handleEliminar = async () => {
        if (!categoria) return;
        
        setLoading(true);
        try {
            const response = await categoriasService.eliminar(categoria.id);
            
            if (response.data.success) {
                // Eliminar del contexto inmediatamente
                eliminarCategoria(categoria.id);
                
                // Mostrar notificación de éxito
                showSuccess(`Categoría "${categoria.nombre}" eliminada exitosamente`);
                
                // Cerrar el modal inmediatamente después de mostrar la notificación
                onClose();
                
                // Llamar al callback de confirmación si existe (para actualizar productos)
                if (onConfirm) {
                    await onConfirm();
                }
            } else {
                const errorMessage = response.data.message || 'Error al eliminar la categoría';
                showError(errorMessage);
            }
        } catch (err) {
            const errorMessage = 'Error al eliminar la categoría';
            showError(errorMessage);
            console.error('Error:', err);
        } finally {
            setLoading(false);
        }
    };

    if (!categoria) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <h2>¿Estás seguro?</h2>
            <p>¿Deseas eliminar la categoría "{categoria.nombre}"? Esta acción no se puede deshacer.</p>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <Button 
                    color="danger" 
                    onClick={handleEliminar}
                    disabled={loading}
                >
                    {loading ? 'Eliminando...' : 'Eliminar'}
                </Button>
                <Button 
                    color="secondary" 
                    onClick={onClose}
                    disabled={loading}
                >
                    Cancelar
                </Button>
            </div>
        </Modal>
    );
};

export default EliminarCategoriaModal; 
import React, { useState } from 'react';
import { useProductos } from '../../context/ProductosContext';
import { useToast } from '../../context/ToastContext';
import { productosService } from '../../services/api';
import Modal from '../UI/Modal/Modal';
import Button from '../UI/Button/Button';
import { useMutation, useQueryClient } from '@tanstack/react-query';

const EliminarProducto = ({ id, nombre, onEliminado, isOpen, onClose, productoId, productoNombre }) => {
    const { eliminarProducto } = useProductos();
    const { showSuccess, showError } = useToast();
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    // Si se pasan isOpen y onClose, funciona como modal
    const isModal = isOpen !== undefined && onClose !== undefined;
    const finalId = productoId || id;
    const finalNombre = productoNombre || nombre;

    const queryClient = useQueryClient();
    const { mutateAsync: eliminarProductoApi } = useMutation({
        mutationFn: (id) => productosService.eliminar(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['productos'] });
        }
    });

    const handleEliminar = async () => {
        if (!isModal && !window.confirm(`¿Estás seguro de que deseas eliminar el producto "${finalNombre || finalId}"?`)) return;
        setLoading(true);
        try {
            const response = await eliminarProductoApi(finalId);
            if (response.data?.success) {
                eliminarProducto(finalId); // mantener UI reactiva
                setSuccess(true);
                showSuccess(`Producto "${finalNombre}" eliminado exitosamente`);
                if (onEliminado) onEliminado();
                if (isModal) onClose();
            } else {
                showError('Error al eliminar el producto');
            }
        } catch (err) {
            showError('Error al eliminar el producto');
        } finally {
            setLoading(false);
        }
    };

    // Si es modal, renderizar el modal
    if (isModal) {
        return (
            <Modal isOpen={isOpen} onClose={onClose}>
                <h2>¿Estás seguro?</h2>
                <p>¿Deseas eliminar el producto "{finalNombre}"? Esta acción no se puede deshacer.</p>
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
    }

    // Si no es modal, renderizar el botón simple
    return (
        <>
            <button className="btn-eliminar" onClick={handleEliminar} disabled={loading || success}>
                {loading ? 'Eliminando...' : success ? 'Eliminado' : 'Eliminar'}
            </button>
        </>
    );
};

export default EliminarProducto; 
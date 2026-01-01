import React, { useEffect } from 'react';
import Modal from '../../UI/Modal/Modal';
import ProductoImagenes from './ProductoImagenes';
import ProductoInfo from './ProductoInfo';
import { useProductoImagenes } from '../../../hooks/useProductoImagenes';
import { useProductoTeclado } from '../../../hooks/useProductoTeclado';
import './ProductoModal.css';

const ProductoModal = ({ producto, isOpen, onClose }) => {
    // Usar hooks personalizados
    const {
        imagenActual,
        imagenCargada,
        imagenesProducto,
        handleImagenLoad,
        handleImagenError,
        cambiarImagen,
        siguienteImagen,
        imagenAnterior
    } = useProductoImagenes(producto, isOpen);

    // Usar hook de teclado
    useProductoTeclado(isOpen, producto, imagenActual, {}, onClose, cambiarImagen);

    // Manejar overflow del body
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        }
        return () => { document.body.style.overflow = 'unset'; };
    }, [isOpen]);

    if (!isOpen || !producto) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} className="modal-producto-ancho">
            <div className="pm-card">
                <div className="pm-grid">
                    <ProductoImagenes
                        producto={producto}
                        imagenActual={imagenActual}
                        imagenCargada={imagenCargada}
                        imagenesProducto={imagenesProducto}
                        handleImagenLoad={handleImagenLoad}
                        handleImagenError={handleImagenError}
                        cambiarImagen={cambiarImagen}
                        siguienteImagen={siguienteImagen}
                        imagenAnterior={imagenAnterior}
                    />
                    <ProductoInfo producto={producto} />
                </div>
            </div>
        </Modal>
    );
};

export default ProductoModal; 
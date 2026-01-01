import { useState, useEffect } from 'react';
import { buildImageUrl } from '../config/api';

export const useProductoImagenes = (producto, isOpen) => {
    const [imagenActual, setImagenActual] = useState(0);
    const [imagenCargada, setImagenCargada] = useState(false);
    const [imagenesCargadas, setImagenesCargadas] = useState({});

    // Resetear estados cuando se abre el modal
    useEffect(() => {
        if (isOpen) {
            setImagenActual(0);
            setImagenCargada(false);
            setImagenesCargadas({});
        }
    }, [isOpen]);

    const getImageUrl = (ruta) => {
        return buildImageUrl(ruta);
    };

    const imagenesProducto = producto?.imagenes?.length > 0 
        ? producto.imagenes.map(img => getImageUrl(img.ruta))
        : [];

    // Manejar carga de imágenes
    const handleImagenLoad = (index) => {
        setImagenesCargadas(prev => ({ ...prev, [index]: true }));
        if (index === imagenActual) {
            setImagenCargada(true);
        }
    };

    const handleImagenError = (index) => {
        setImagenesCargadas(prev => ({ ...prev, [index]: true }));
        if (index === imagenActual) {
            setImagenCargada(true);
        }
    };

    // Navegación de imágenes
    const cambiarImagen = (nuevaImagen) => {
        setImagenActual(nuevaImagen);
        setImagenCargada(imagenesCargadas[nuevaImagen] || false);
    };

    const siguienteImagen = () => {
        const siguiente = (imagenActual + 1) % imagenesProducto.length;
        cambiarImagen(siguiente);
    };

    const imagenAnterior = () => {
        const anterior = imagenActual === 0 ? imagenesProducto.length - 1 : imagenActual - 1;
        cambiarImagen(anterior);
    };

    return {
        imagenActual,
        imagenCargada,
        imagenesProducto,
        handleImagenLoad,
        handleImagenError,
        cambiarImagen,
        siguienteImagen,
        imagenAnterior
    };
}; 
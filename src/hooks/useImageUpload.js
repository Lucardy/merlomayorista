import { useState, useEffect } from 'react';
import { buildImageUrl, getApiUrl } from '../config/api';

export const useImageUpload = (producto = null) => {
    const [imagenes, setImagenes] = useState([]);
    const [previewUrls, setPreviewUrls] = useState([]);
    const [uploadingImages, setUploadingImages] = useState(false);

    const getImageUrl = (ruta) => {
        return buildImageUrl(ruta);
    };

    // Inicializar con imágenes existentes del producto
    useEffect(() => {
        if (producto && producto.imagenes) {
            const urls = producto.imagenes.map(img => getImageUrl(img.ruta));
            setPreviewUrls(urls);
            setImagenes(producto.imagenes);
        }
    }, [producto]);

    const handleImageUpload = async (event) => {
        const files = Array.from(event.target.files);
        if (files.length === 0) return;

        setUploadingImages(true);

        try {
            const newImages = [];
            const newUrls = [];

            for (const file of files) {
                // Validar tipo de archivo
                if (!file.type.startsWith('image/')) {
                    console.error('Archivo no válido:', file.name);
                    continue;
                }

                // Validar tamaño (1MB máximo)
                if (file.size > 1024 * 1024) {
                    console.error('Archivo demasiado grande:', file.name);
                    continue;
                }

                // Crear URL de preview
                const previewUrl = URL.createObjectURL(file);
                newUrls.push(previewUrl);

                // Preparar datos para subir
                const formData = new FormData();
                formData.append('imagen', file); // Cambiado de 'image' a 'imagen'

                // Subir imagen al servidor
                const response = await fetch(getApiUrl('PRODUCTOS', 'UPLOAD_IMAGE'), {
                    method: 'POST',
                    credentials: 'include',
                    body: formData
                });

                if (!response.ok) {
                    throw new Error(`Error al subir ${file.name}`);
                }

                const result = await response.json();
                
                if (result.success) {
                    newImages.push({
                        ruta: result.data.ruta, // Cambiado de imagePath a ruta
                        nombre_archivo: result.data.nombre_archivo,
                        orden: imagenes.length + newImages.length
                    });
                } else {
                    throw new Error(result.message || `Error al subir ${file.name}`);
                }
            }

            // Actualizar estado
            setImagenes(prev => [...prev, ...newImages]);
            setPreviewUrls(prev => [...prev, ...newUrls]);

        } catch (error) {
            console.error('Error al subir imágenes:', error);
            alert('Error al subir una o más imágenes: ' + error.message);
        } finally {
            setUploadingImages(false);
        }
    };

    const handleRemoveImage = (index) => {
        setImagenes(prev => prev.filter((_, i) => i !== index));
        setPreviewUrls(prev => prev.filter((_, i) => i !== index));
    };

    const resetImages = () => {
        setImagenes([]);
        setPreviewUrls([]);
    };

    return {
        imagenes,
        previewUrls,
        uploadingImages,
        handleImageUpload,
        handleRemoveImage,
        resetImages
    };
}; 
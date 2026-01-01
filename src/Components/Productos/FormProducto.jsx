import React from 'react';
import { useProductoForm } from '../../hooks/useProductoForm';
import { useImageUpload } from '../../hooks/useImageUpload';
import ProductoForm from './ProductoForm';
import './FormProducto.css';

const FormProducto = ({ producto = null, onClose = null }) => {
    // Usar los hooks personalizados
    const {
        formData,
        errors,
        loading,
        handleChange,
        handleSubmit,
        resetForm
    } = useProductoForm(producto, onClose);

    const {
        imagenes,
        previewUrls,
        uploadingImages,
        handleImageUpload,
        handleRemoveImage,
        resetImages
    } = useImageUpload(producto);

    // Manejar el envío del formulario con las imágenes
    const onSubmit = (e) => {
        handleSubmit(e, imagenes);
    };

    return (
        <div className="form-producto-container">
            <ProductoForm
                formData={formData}
                errors={errors}
                loading={loading}
                uploadingImages={uploadingImages}
                imagenes={imagenes}
                previewUrls={previewUrls}
                onFormChange={handleChange}
                onImageUpload={handleImageUpload}
                onRemoveImage={handleRemoveImage}
                onSubmit={onSubmit}
            />
        </div>
    );
};

export default FormProducto; 
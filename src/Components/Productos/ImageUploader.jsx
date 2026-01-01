import React from 'react';
import { FaUpload, FaTrash } from 'react-icons/fa';
import './ImageUploader.css';

const ImageUploader = ({ 
    imagenes, 
    previewUrls, 
    uploadingImages, 
    onImageUpload, 
    onRemoveImage, 
    disabled = false 
}) => {
    return (
        <div className="form-section">
            <label>Imágenes del Producto:</label>
            <div className="image-upload-container">
                <div className="image-upload-area">
                    <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={onImageUpload}
                        disabled={disabled || uploadingImages}
                        id="image-upload"
                        style={{ display: 'none' }}
                    />
                    <label 
                        htmlFor="image-upload" 
                        className={`upload-button ${disabled || uploadingImages ? 'disabled' : ''}`}
                    >
                        <FaUpload />
                        {uploadingImages ? 'Subiendo...' : 'Subir Imágenes'}
                    </label>
                    <p className="upload-hint">
                        Formatos: JPG, PNG, WEBP, AVIF. Máximo 1MB por imagen.
                    </p>
                </div>

                {previewUrls.length > 0 && (
                    <div className="image-preview-container">
                        <h4>Imágenes ({previewUrls.length}):</h4>
                        <div className="image-grid">
                            {previewUrls.map((url, index) => (
                                <div key={index} className="image-preview-item">
                                    <img 
                                        src={url} 
                                        alt={`Imagen ${index + 1}`}
                                        className="image-preview"
                                    />
                                    <button
                                        type="button"
                                        className="remove-image-btn"
                                        onClick={() => onRemoveImage(index)}
                                        disabled={disabled}
                                        aria-label={`Eliminar imagen ${index + 1}`}
                                    >
                                        <FaTrash />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ImageUploader; 
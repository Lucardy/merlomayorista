import React, { useState, useEffect, useRef } from 'react';
import { FaUpload, FaFileExcel, FaSpinner, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';
import API_CONFIG from '../../../config/api';
import './ImportProductos.css';

const ImportProductos = ({ onClose, onImportSuccess }) => {
    const [archivo, setArchivo] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [resultado, setResultado] = useState(null);
    const [error, setError] = useState(null);

    const fileInputRef = useRef(null);

    // Debug: Log del estado del archivo cuando cambie
    useEffect(() => {
        console.log('Estado del archivo actualizado:', archivo ? archivo.name : 'null');
    }, [archivo]);

    // Limpiar estado cuando se monta el componente
    useEffect(() => {
        setArchivo(null);
        setError(null);
        setResultado(null);
        setIsUploading(false);
    }, []);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        console.log('Archivo seleccionado:', file); // Debug
        
        if (file) {
            const extension = file.name.split('.').pop().toLowerCase();
            const extensionesPermitidas = ['xlsx', 'xls', 'csv'];
            
            console.log('Extensión del archivo:', extension); // Debug
            
            if (!extensionesPermitidas.includes(extension)) {
                setError('Formato de archivo no permitido. Use: .xlsx, .xls o .csv');
                setArchivo(null);
                return;
            }
            
            setError(null);
            setArchivo(file);
            console.log('Archivo guardado en estado:', file.name); // Debug
        } else {
            console.log('No se seleccionó ningún archivo'); // Debug
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        console.log('Formulario enviado - Estado del archivo:', archivo); // Debug
        
        if (!archivo) {
            setError('Por favor selecciona un archivo');
            return;
        }

        setIsUploading(true);
        setError(null);
        setResultado(null);

        const formData = new FormData();
        formData.append('archivo', archivo);
        
        console.log('FormData creado:', formData); // Debug
        console.log('Archivo en FormData:', formData.get('archivo')); // Debug

        try {
            const response = await fetch(`${API_CONFIG.BASE_URL}/endpoints/productos/import.php`, {
                method: 'POST',
                body: formData,
            });
            
            console.log('Respuesta del servidor:', response.status); // Debug

            const data = await response.json();

            if (response.ok) {
                setResultado(data);
                // Notificar éxito y recargar productos
                if (onImportSuccess) {
                    onImportSuccess();
                }
                // Cerrar el modal después de 3 segundos si hay onClose
                if (onClose) {
                    setTimeout(() => {
                        onClose();
                    }, 3000);
                }
            } else {
                setError(data.message || 'Error en la importación');
            }
        } catch (err) {
            setError('Error de conexión: ' + err.message);
        } finally {
            setIsUploading(false);
        }
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.currentTarget.classList.add('drag-over');
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        e.currentTarget.classList.remove('drag-over');
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.currentTarget.classList.remove('drag-over');
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            const file = files[0];
            const event = { target: { files: [file] } };
            handleFileChange(event);
        }
    };

    return (
        <div className="import-productos">
            <div className="import-header">
                <p>Sube un archivo Excel o CSV con los datos de tus productos</p>
            </div>

            <div className="import-instructions">
                <h3>Formato del archivo:</h3>
                <ul>
                    <li><strong>Columna A:</strong> Código del producto (obligatorio)</li>
                    <li><strong>Columna B:</strong> Descripción del producto (obligatorio)</li>
                    <li><strong>Columna C:</strong> Precio (obligatorio)</li>
                    <li>La primera fila debe contener los encabezados</li>
                </ul>
                
                <div className="file-format-info">
                    <FaFileExcel className="excel-icon" />
                    <span>Formatos soportados: .xlsx, .xls, .csv</span>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="import-form">
                <div 
                    className="file-upload-area"
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={(e) => {
                        // Prevenir que el clic en el área active el input file
                        e.preventDefault();
                        fileInputRef.current?.click();
                    }}
                >
                    <FaUpload className="upload-icon" />
                    <p>Arrastra y suelta tu archivo aquí o</p>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".xlsx,.xls,.csv"
                        onChange={handleFileChange}
                        id="archivo"
                        className="file-input"
                        style={{ display: 'none' }}
                    />
                    <div className="file-label">
                        Seleccionar archivo
                    </div>
                </div>

                {archivo && (
                    <div className="file-selected">
                        <FaFileExcel className="file-icon" />
                        <span>{archivo.name}</span>
                        <span className="file-size">
                            ({(archivo.size / 1024 / 1024).toFixed(2)} MB)
                        </span>
                        <div style={{ fontSize: '0.8rem', color: '#666', marginTop: '0.5rem' }}>
                            Archivo listo para importar
                        </div>
                    </div>
                )}

                {!archivo && (
                    <div style={{ 
                        background: '#f8f9fa', 
                        padding: '0.5rem', 
                        borderRadius: '4px', 
                        fontSize: '0.8rem', 
                        color: '#666',
                        marginTop: '0.5rem'
                    }}>
                        No hay archivo seleccionado
                    </div>
                )}

                {error && (
                    <div className="error-message">
                        <FaExclamationTriangle className="error-icon" />
                        <span>{error}</span>
                    </div>
                )}

                <button 
                    type="submit" 
                    className="import-button"
                    disabled={!archivo || isUploading}
                    onClick={(e) => {
                        // Asegurar que el clic en el botón no active el input file
                        e.stopPropagation();
                        console.log('Botón Importar Productos clickeado'); // Debug
                    }}
                >
                    {isUploading ? (
                        <>
                            <FaSpinner className="spinner" />
                            Importando...
                        </>
                    ) : (
                        <>
                            <FaUpload />
                            Importar Productos
                        </>
                    )}
                </button>
            </form>

            {resultado && (
                <div className="import-result">
                    <div className="result-header">
                        <FaCheckCircle className="success-icon" />
                        <h3>Importación Completada</h3>
                    </div>
                    
                    <div className="result-stats">
                        <div className="stat-item">
                            <span className="stat-number">{resultado.data.importados}</span>
                            <span className="stat-label">Productos Importados</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-number">{resultado.data.actualizados}</span>
                            <span className="stat-label">Productos Actualizados</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-number">{resultado.data.total_procesados}</span>
                            <span className="stat-label">Total Procesados</span>
                        </div>
                    </div>

                    {resultado.data.errores && resultado.data.errores.length > 0 && (
                        <div className="import-errors">
                            <h4>Errores encontrados ({resultado.data.errores.length}):</h4>
                            <ul>
                                {resultado.data.errores.map((error, index) => (
                                    <li key={index}>{error}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default ImportProductos;

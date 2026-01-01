import React, { useState, useEffect, useRef } from 'react';
import { FaUpload, FaFileExcel, FaSpinner, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';
import API_CONFIG from '../../../config/api';
import './ImportProductos.css';

const ImportProductosV2 = ({ onClose, onImportSuccess }) => {
    const [archivo, setArchivo] = useState(null);
    const [familiaSeleccionada, setFamiliaSeleccionada] = useState('');
    const [rubroSeleccionado, setRubroSeleccionado] = useState('');
    const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('');
    const [categorias, setCategorias] = useState([]);
    const [familias, setFamilias] = useState([]);
    const [rubros, setRubros] = useState([]);
    const [duplicadosAccion, setDuplicadosAccion] = useState('actualizar'); // 'actualizar' o 'saltar'
    const [isUploading, setIsUploading] = useState(false);
    const [resultado, setResultado] = useState(null);
    const [error, setError] = useState(null);

    const fileInputRef = useRef(null);

    // Debug: Log del estado del archivo cuando cambie
    useEffect(() => {
        console.log('Estado del archivo actualizado:', archivo ? archivo.name : 'null');
    }, [archivo]);

    // Cargar categorías al montar el componente
    useEffect(() => {
        cargarCategorias();
    }, []);

    // Limpiar estado cuando se monta el componente
    useEffect(() => {
        setArchivo(null);
        setFamiliaSeleccionada('');
        setRubroSeleccionado('');
        setCategoriaSeleccionada('');
        setError(null);
        setResultado(null);
        setIsUploading(false);
    }, []);

    const cargarCategorias = async () => {
        try {
            const response = await fetch(`${API_CONFIG.BASE_URL}/endpoints/categorias/read.php`);
            const data = await response.json();
            
            if (response.ok && data.success) {
                // Organizar categorías por jerarquía
                const categoriasOrganizadas = organizarCategoriasPorJerarquia(data.data || []);
                setCategorias(categoriasOrganizadas);
                
                // Separar familias y rubros para los selects
                const familias = data.data.filter(cat => !cat.parent_id);
                const rubros = data.data.filter(cat => cat.parent_id);
                
                setFamilias(familias);
                setRubros(rubros);
            } else {
                console.error('Error al cargar categorías:', data.message);
            }
        } catch (err) {
            console.error('Error de conexión al cargar categorías:', err);
        }
    };

    const organizarCategoriasPorJerarquia = (categorias) => {
        // Separar categorías por nivel
        const familias = categorias.filter(cat => !cat.parent_id);
        const rubros = categorias.filter(cat => cat.parent_id && 
            familias.some(fam => fam.id === cat.parent_id));
        const subrubros = categorias.filter(cat => cat.parent_id && 
            rubros.some(rub => rub.id === cat.parent_id));

        // Crear lista organizada
        const categoriasOrganizadas = [];

        // Agregar familias (nivel 1)
        familias.forEach(familia => {
            categoriasOrganizadas.push({
                ...familia,
                nivel: 1,
                nombreMostrado: `🔴 ${familia.nombre} (Familia)`,
                esFamilia: true
            });

            // Agregar rubros de esta familia (nivel 2)
            const rubrosDeFamilia = rubros.filter(rub => rub.parent_id === familia.id);
            rubrosDeFamilia.forEach(rubro => {
                categoriasOrganizadas.push({
                    ...rubro,
                    nivel: 2,
                    nombreMostrado: `  🔵 ${rubro.nombre} (Rubro)`,
                    esRubro: true
                });

                // Agregar subrubros de este rubro (nivel 3)
                const subrubrosDeRubro = subrubros.filter(sub => sub.parent_id === rubro.id);
                subrubrosDeRubro.forEach(subrubro => {
                    categoriasOrganizadas.push({
                        ...subrubro,
                        nivel: 3,
                        nombreMostrado: `    ⚫ ${subrubro.nombre} (Subrubro)`,
                        esSubrubro: true
                    });
                });
            });
        });

        return categoriasOrganizadas;
    };

    // Obtener rubros de la familia seleccionada
    const obtenerRubrosDeFamilia = (familiaId) => {
        if (!familiaId) return [];
        return rubros.filter(rubro => rubro.parent_id === parseInt(familiaId));
    };

    // Manejar cambio de familia
    const handleFamiliaChange = (familiaId) => {
        setFamiliaSeleccionada(familiaId);
        setRubroSeleccionado('');
        setCategoriaSeleccionada(familiaId); // Si no hay rubro seleccionado, usar la familia
    };

    // Manejar cambio de rubro
    const handleRubroChange = (rubroId) => {
        setRubroSeleccionado(rubroId);
        setCategoriaSeleccionada(rubroId); // Usar el rubro como categoría final
    };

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

    const handleImportClick = async () => {
        console.log('Función handleImportClick ejecutada'); // Debug
        console.log('Estado del archivo al importar:', archivo); // Debug
        
        if (!archivo) {
            setError('Por favor selecciona un archivo');
            return;
        }

        if (!familiaSeleccionada) {
            setError('Por favor selecciona una familia para los productos');
            return;
        }

        setIsUploading(true);
        setError(null);
        setResultado(null);

        const formData = new FormData();
        formData.append('archivo', archivo);
        formData.append('familia_id', familiaSeleccionada);
        if (rubroSeleccionado) {
            formData.append('rubro_id', rubroSeleccionado);
        }
        formData.append('duplicados_accion', duplicadosAccion);
        
        console.log('FormData creado:', formData); // Debug
        console.log('Archivo en FormData:', formData.get('archivo')); // Debug
        console.log('Categoría seleccionada:', categoriaSeleccionada); // Debug

        try {
            const response = await fetch(`${API_CONFIG.BASE_URL}/endpoints/productos/import_por_rubro.php`, {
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

    const handleSelectFile = () => {
        fileInputRef.current?.click();
    };

    return (
        <div className="import-productos">
                         <div className="import-header">
                 <p>Sube un archivo Excel o CSV con los datos de tus productos. El sistema detectará automáticamente rubros, códigos, descripciones y precios.</p>
             </div>

                         <div className="import-instructions">
                 <h3>📋 Detección Inteligente de Datos:</h3>
                 <p style={{ color: '#666', fontSize: '0.9rem', marginBottom: '1rem' }}>
                     El sistema detecta automáticamente los datos de tus productos sin importar en qué columnas estén ubicados.
                 </p>
                 
                 <div style={{ 
                     backgroundColor: '#f8f9fa', 
                     padding: '1rem', 
                     borderRadius: '8px', 
                     border: '1px solid #e9ecef',
                     marginBottom: '1rem'
                 }}>
                     <h4 style={{ margin: '0 0 0.5rem 0', color: '#333' }}>🔍 Criterios de detección:</h4>
                     <ul style={{ margin: '0', paddingLeft: '1.5rem', color: '#555' }}>
                         <li><strong>Rubros:</strong> Texto en columna A sin código ni precio (ej: "OTROS QUESOS")</li>
                         <li><strong>Código:</strong> Números de 1 a 5 dígitos</li>
                         <li><strong>Precio:</strong> Valores que empiezan con $</li>
                         <li><strong>Descripción:</strong> Texto ubicado entre el código y el precio</li>
                     </ul>
                 </div>
                 
                 <div className="file-format-info">
                     <FaFileExcel className="excel-icon" />
                     <span>Formatos soportados: .xlsx, .xls, .csv</span>
                 </div>
             </div>

            <div className="import-form">
                <div 
                    className="file-upload-area"
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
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
                    <button 
                        type="button" 
                        className="file-label"
                        onClick={handleSelectFile}
                    >
                        Seleccionar archivo
                    </button>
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

                                 {/* Selector de familia */}
                 <div className="familia-selector" style={{ marginTop: '1rem' }}>
                     <label htmlFor="familia" style={{ 
                         display: 'block', 
                         marginBottom: '0.5rem', 
                         fontWeight: 'bold',
                         color: '#333'
                     }}>
                         🔴 Familia (obligatorio):
                     </label>
                     <select
                         id="familia"
                         value={familiaSeleccionada}
                         onChange={(e) => handleFamiliaChange(e.target.value)}
                         style={{
                             width: '100%',
                             padding: '0.75rem',
                             border: '1px solid #ddd',
                             borderRadius: '4px',
                             fontSize: '1rem',
                             backgroundColor: '#fff'
                         }}
                     >
                         <option value="">Selecciona una familia</option>
                         {familias.map((familia) => (
                             <option key={familia.id} value={familia.id}>
                                 {familia.nombre}
                             </option>
                         ))}
                     </select>
                 </div>

                 {/* Selector de rubro (solo se muestra si hay familia seleccionada) */}
                 {familiaSeleccionada && (
                     <div className="rubro-selector" style={{ marginTop: '1rem' }}>
                         <label htmlFor="rubro" style={{ 
                             display: 'block', 
                             marginBottom: '0.5rem', 
                             fontWeight: 'bold',
                             color: '#333'
                         }}>
                             🔵 Rubro (opcional):
                         </label>
                         <select
                             id="rubro"
                             value={rubroSeleccionado}
                             onChange={(e) => handleRubroChange(e.target.value)}
                             style={{
                                 width: '100%',
                                 padding: '0.75rem',
                                 border: '1px solid #ddd',
                                 borderRadius: '4px',
                                 fontSize: '1rem',
                                 backgroundColor: '#fff'
                             }}
                         >
                             <option value="">Usar solo la familia</option>
                             {obtenerRubrosDeFamilia(familiaSeleccionada).map((rubro) => (
                                 <option key={rubro.id} value={rubro.id}>
                                     {rubro.nombre}
                                 </option>
                             ))}
                         </select>
                         <div style={{ 
                             fontSize: '0.8rem', 
                             color: '#666', 
                             marginTop: '0.5rem',
                             fontStyle: 'italic'
                         }}>
                             Si no seleccionas un rubro, el sistema detectará automáticamente los rubros del Excel.
                             Si dejas "Usar solo la familia", se importarán en la familia principal.
                         </div>
                     </div>
                 )}

                 {/* Información de la selección */}
                 {familiaSeleccionada && (
                     <div style={{ 
                         fontSize: '0.9rem', 
                         color: '#059669', 
                         marginTop: '0.5rem',
                         padding: '0.5rem',
                         backgroundColor: '#ecfdf5',
                         borderRadius: '4px',
                         border: '1px solid #a7f3d0'
                     }}>
                         <strong>✅ Categoría seleccionada:</strong> {
                             rubroSeleccionado 
                                 ? `${familias.find(f => f.id === parseInt(familiaSeleccionada))?.nombre} → ${rubros.find(r => r.id === parseInt(rubroSeleccionado))?.nombre}`
                                 : familias.find(f => f.id === parseInt(familiaSeleccionada))?.nombre
                         }
                     </div>
                 )}

                 {familias.length === 0 && (
                     <div style={{ 
                         fontSize: '0.8rem', 
                         color: '#666', 
                         marginTop: '0.5rem',
                         fontStyle: 'italic'
                     }}>
                         Cargando familias...
                     </div>
                 )}

                {/* Selector de acción para duplicados */}
                <div className="duplicados-selector" style={{ marginTop: '1rem' }}>
                    <label htmlFor="duplicados" style={{ 
                        display: 'block', 
                        marginBottom: '0.5rem', 
                        fontWeight: 'bold',
                        color: '#333'
                    }}>
                        Si encuentra productos duplicados:
                    </label>
                    <select
                        id="duplicados"
                        value={duplicadosAccion}
                        onChange={(e) => setDuplicadosAccion(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '0.75rem',
                            border: '1px solid #ddd',
                            borderRadius: '4px',
                            fontSize: '1rem',
                            backgroundColor: '#fff'
                        }}
                    >
                        <option value="actualizar">Actualizar productos existentes</option>
                        <option value="saltar">Saltar productos duplicados</option>
                    </select>
                    <div style={{ 
                        fontSize: '0.8rem', 
                        color: '#666', 
                        marginTop: '0.5rem',
                        fontStyle: 'italic'
                    }}>
                        {duplicadosAccion === 'actualizar' 
                            ? 'Los productos existentes se actualizarán con los nuevos datos'
                            : 'Los productos existentes se mantendrán sin cambios'
                        }
                    </div>
                </div>

                {error && (
                    <div className="error-message">
                        <FaExclamationTriangle className="error-icon" />
                        <span>{error}</span>
                    </div>
                )}

                                 <button 
                     type="button" 
                     className="import-button"
                     disabled={!archivo || !familiaSeleccionada || isUploading}
                     onClick={handleImportClick}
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
            </div>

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
                            <span className="stat-number">{resultado.data.reactivados || 0}</span>
                            <span className="stat-label">Productos Reactivados</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-number">{resultado.data.desactivados || 0}</span>
                            <span className="stat-label">Productos Desactivados</span>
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

export default ImportProductosV2;

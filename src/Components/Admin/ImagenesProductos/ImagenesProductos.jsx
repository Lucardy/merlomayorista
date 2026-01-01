import React, { useState, useEffect } from 'react';
import { authApi } from '../../../services/api';

const ImagenesProductos = () => {
    const [estadisticas, setEstadisticas] = useState(null);
    const [loading, setLoading] = useState(false);
    const [mensaje, setMensaje] = useState('');
    const [error, setError] = useState('');

    const API_BASE_URL = `${import.meta.env.VITE_API_URL || 'http://localhost/merlomayorista/api'}/endpoints/imagenes/scan.php`;

    useEffect(() => {
        cargarEstadisticas();
    }, []);

    const cargarEstadisticas = async () => {
        try {
            setLoading(true);
            const response = await authApi.get(`${API_BASE_URL}?accion=estadisticas`);
            setEstadisticas(response.data.data);
            setError('');
        } catch (err) {
            setError('Error al cargar estadísticas: ' + (err.response?.data?.message || err.message));
        } finally {
            setLoading(false);
        }
    };

    const escanearImagenes = async () => {
        try {
            setLoading(true);
            setMensaje('');
            setError('');
            
            const response = await authApi.post(`${API_BASE_URL}?accion=escanear`);
            const resultado = response.data.data;
            
            setMensaje(`Escaneo completado: ${resultado.imagenes_asignadas} imágenes asignadas, ${resultado.imagenes_no_encontradas} no encontradas`);
            
            // Recargar estadísticas
            await cargarEstadisticas();
            
        } catch (err) {
            setError('Error al escanear imágenes: ' + (err.response?.data?.message || err.message));
        } finally {
            setLoading(false);
        }
    };

    const limpiarImagenesHuerfanas = async () => {
        if (!window.confirm('¿Estás seguro de que quieres limpiar las imágenes huérfanas? Esta acción no se puede deshacer.')) {
            return;
        }

        try {
            setLoading(true);
            setMensaje('');
            setError('');
            
            const response = await authApi.post(`${API_BASE_URL}?accion=limpiar`);
            const resultado = response.data.data;
            
            setMensaje(`Limpieza completada: ${resultado.imagenes_eliminadas} imágenes huérfanas eliminadas`);
            
            // Recargar estadísticas
            await cargarEstadisticas();
            
        } catch (err) {
            setError('Error al limpiar imágenes: ' + (err.response?.data?.message || err.message));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: '1rem', maxWidth: '100%' }}>
            <h2 style={{ 
                color: '#333', 
                marginBottom: '1.5rem',
                borderBottom: '2px solid #007bff',
                paddingBottom: '0.5rem',
                fontSize: '1.5rem'
            }}>
                🖼️ Gestión de Imágenes de Productos
            </h2>

            {/* Instrucciones */}
            <div style={{ 
                backgroundColor: '#f8f9fa', 
                padding: '0.75rem', 
                borderRadius: '6px',
                marginBottom: '1.5rem',
                borderLeft: '4px solid #007bff'
            }}>
                <h4 style={{ margin: '0 0 0.75rem 0', color: '#007bff', fontSize: '1rem' }}>📋 Instrucciones:</h4>
                <ol style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.9rem' }}>
                    <li>Coloca todas las imágenes de productos en la carpeta <code>api/imagenes_productos/</code></li>
                    <li>Los nombres de los archivos deben empezar con el código del producto (1-5 dígitos)</li>
                    <li>Formatos soportados: JPG, JPEG, PNG, GIF, WEBP</li>
                    <li>Ejemplo: <code>06397.jpg</code>, <code>2343_producto.png</code></li>
                </ol>
            </div>

            {/* Estadísticas */}
            {estadisticas && (
                <div style={{ 
                    backgroundColor: '#fff', 
                    padding: '1rem', 
                    borderRadius: '6px',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                    marginBottom: '1.5rem'
                }}>
                    <h4 style={{ margin: '0 0 0.75rem 0', color: '#333', fontSize: '1.1rem' }}>📊 Estadísticas</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.75rem' }}>
                        <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: '#e3f2fd', borderRadius: '6px' }}>
                            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1976d2' }}>
                                {estadisticas.total_productos}
                            </div>
                            <div style={{ color: '#666' }}>Total Productos</div>
                        </div>
                        <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: '#e8f5e8', borderRadius: '6px' }}>
                            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#2e7d32' }}>
                                {estadisticas.productos_con_imagenes}
                            </div>
                            <div style={{ color: '#666' }}>Con Imágenes</div>
                        </div>
                        <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: '#fff3e0', borderRadius: '6px' }}>
                            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#f57c00' }}>
                                {estadisticas.productos_sin_imagenes}
                            </div>
                            <div style={{ color: '#666' }}>Sin Imágenes</div>
                        </div>
                        <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: '#f3e5f5', borderRadius: '6px' }}>
                            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#7b1fa2' }}>
                                {estadisticas.porcentaje_cobertura}%
                            </div>
                            <div style={{ color: '#666' }}>Cobertura</div>
                        </div>
                        <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: '#e0f2f1', borderRadius: '6px' }}>
                            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#00695c' }}>
                                {estadisticas.archivos_en_carpeta}
                            </div>
                            <div style={{ color: '#666' }}>Archivos en Carpeta</div>
                        </div>
                        <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: '#fce4ec', borderRadius: '6px' }}>
                            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#c2185b' }}>
                                {estadisticas.total_imagenes_asignadas}
                            </div>
                            <div style={{ color: '#666' }}>Imágenes Asignadas</div>
                        </div>
                    </div>
                </div>
            )}

            {/* Botones de acción */}
            <div style={{ 
                display: 'flex', 
                gap: '0.75rem', 
                flexWrap: 'wrap',
                marginBottom: '1.5rem'
            }}>
                <button
                    onClick={escanearImagenes}
                    disabled={loading}
                    style={{
                        padding: '0.5rem 1rem',
                        backgroundColor: '#007bff',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: loading ? 'not-allowed' : 'pointer',
                        fontSize: '0.9rem',
                        fontWeight: 'bold',
                        opacity: loading ? 0.6 : 1
                    }}
                >
                    {loading ? '⏳ Escaneando...' : '🔍 Escanear y Asignar Imágenes'}
                </button>

                <button
                    onClick={limpiarImagenesHuerfanas}
                    disabled={loading}
                    style={{
                        padding: '0.5rem 1rem',
                        backgroundColor: '#dc3545',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: loading ? 'not-allowed' : 'pointer',
                        fontSize: '0.9rem',
                        fontWeight: 'bold',
                        opacity: loading ? 0.6 : 1
                    }}
                >
                    {loading ? '⏳ Limpiando...' : '🧹 Limpiar Imágenes Huérfanas'}
                </button>

                <button
                    onClick={cargarEstadisticas}
                    disabled={loading}
                    style={{
                        padding: '0.5rem 1rem',
                        backgroundColor: '#28a745',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: loading ? 'not-allowed' : 'pointer',
                        fontSize: '0.9rem',
                        fontWeight: 'bold',
                        opacity: loading ? 0.6 : 1
                    }}
                >
                    🔄 Actualizar Estadísticas
                </button>
            </div>

            {/* Mensajes */}
            {mensaje && (
                <div style={{ 
                    backgroundColor: '#d4edda', 
                    color: '#155724', 
                    padding: '1rem', 
                    borderRadius: '6px',
                    marginBottom: '1rem',
                    border: '1px solid #c3e6cb'
                }}>
                    ✅ {mensaje}
                </div>
            )}

            {error && (
                <div style={{ 
                    backgroundColor: '#f8d7da', 
                    color: '#721c24', 
                    padding: '1rem', 
                    borderRadius: '6px',
                    marginBottom: '1rem',
                    border: '1px solid #f5c6cb'
                }}>
                    ❌ {error}
                </div>
            )}

            {/* Información adicional */}
            <div style={{ 
                backgroundColor: '#fff3cd', 
                padding: '0.75rem', 
                borderRadius: '6px',
                border: '1px solid #ffeaa7'
            }}>
                <h5 style={{ margin: '0 0 0.5rem 0', color: '#856404', fontSize: '0.95rem' }}>💡 Información:</h5>
                <ul style={{ margin: 0, paddingLeft: '1.25rem', color: '#856404', fontSize: '0.85rem' }}>
                    <li>El escaneo asigna automáticamente las imágenes a los productos según el código</li>
                    <li>La primera imagen de cada producto se marca como principal</li>
                    <li>Las imágenes huérfanas son aquellas en la BD que no existen en la carpeta</li>
                    <li>Puedes ejecutar el escaneo múltiples veces sin duplicar imágenes</li>
                </ul>
            </div>
        </div>
    );
};

export default ImagenesProductos;

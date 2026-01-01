import React, { useState } from 'react';
import API_CONFIG from '../../../config/api';

const ImportProductosConRubros = () => {
    const [archivo, setArchivo] = useState(null);
    const [duplicadosAccion, setDuplicadosAccion] = useState('actualizar');
    const [importando, setImportando] = useState(false);
    const [resultado, setResultado] = useState(null);
    const [error, setError] = useState(null);
    const [mostrarAyuda, setMostrarAyuda] = useState(false);

    const handleArchivoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const extension = file.name.split('.').pop().toLowerCase();
            if (['xlsx', 'xls'].includes(extension)) {
                setArchivo(file);
                setError(null);
            } else {
                setError('Solo se permiten archivos Excel (.xlsx, .xls)');
                setArchivo(null);
            }
        }
    };

    const handleImportar = async () => {
        if (!archivo) {
            setError('Por favor selecciona un archivo');
            return;
        }

        setImportando(true);
        setError(null);
        setResultado(null);

        try {
            const formData = new FormData();
            formData.append('archivo', archivo);
            formData.append('duplicados_accion', duplicadosAccion);

            console.log('Enviando archivo:', archivo.name);
            console.log('URL:', `${API_CONFIG.BASE_URL}/endpoints/productos/import_estructura_simplificada.php`);

            const response = await fetch(`${API_CONFIG.BASE_URL}/endpoints/productos/import_estructura_simplificada.php`, {
                method: 'POST',
                body: formData
            });

            console.log('Response status:', response.status);
            console.log('Response headers:', response.headers);

            // Verificar si la respuesta es JSON
            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                // Si no es JSON, leer como texto para ver el error
                const textResponse = await response.text();
                console.error('Respuesta no JSON:', textResponse);
                throw new Error(`El servidor devolvió un error HTML en lugar de JSON. Status: ${response.status}. Respuesta: ${textResponse.substring(0, 200)}...`);
            }

            const data = await response.json();
            console.log('Response data:', data);

            if (data.success) {
                setResultado(data.data);
                setArchivo(null);
                // Limpiar el input de archivo
                const fileInput = document.getElementById('archivo-rubros');
                if (fileInput) fileInput.value = '';
            } else {
                setError(data.message || 'Error en la importación');
            }
        } catch (err) {
            console.error('Error completo:', err);
            setError('Error de conexión: ' + err.message);
        } finally {
            setImportando(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
            <div className="mb-6">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800 mb-2">
                            🏗️ Importar Estructura Completa del Catálogo
                        </h2>
                        <p className="text-gray-600">
                            Importa productos desde un Excel con estructura jerárquica simplificada. 
                            Detecta automáticamente Familias y Rubros por contenido de texto.
                            Los productos se asignan directamente a los rubros (sin subrubros).
                            Formato: "familia [nombre]" para familias, "rubro [nombre]" para rubros.
                            Ideal para cargar todo el catálogo de productos con estructura simple y clara.
                        </p>
                    </div>
                    <button
                        onClick={() => setMostrarAyuda(!mostrarAyuda)}
                        className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    >
                        {mostrarAyuda ? '❌ Ocultar Ayuda' : '❓ Ayuda ZIP'}
                    </button>
                </div>
                
                {/* Panel de ayuda para extensión ZIP */}
                {mostrarAyuda && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                        <h3 className="font-semibold text-yellow-800 mb-3">🔧 Solución para Error de Extensión ZIP</h3>
                        <div className="text-sm text-yellow-700 space-y-3">
                            <p><strong>Si ves el error "Class 'ZipArchive' not found":</strong></p>
                            <ol className="list-decimal list-inside space-y-2 ml-4">
                                <li><strong>Abrir php.ini:</strong> Ve a <code className="bg-yellow-100 px-1 rounded">C:\xampp\php\php.ini</code></li>
                                <li><strong>Buscar la línea:</strong> Presiona <kbd className="bg-gray-200 px-1 rounded">Ctrl + F</kbd> y busca <code className="bg-yellow-100 px-1 rounded">;extension=zip</code></li>
                                <li><strong>Habilitar:</strong> Quita el punto y coma: cambia <code className="bg-yellow-100 px-1 rounded">;extension=zip</code> a <code className="bg-yellow-100 px-1 rounded">extension=zip</code></li>
                                <li><strong>Guardar:</strong> Presiona <kbd className="bg-gray-200 px-1 rounded">Ctrl + S</kbd> y cierra el editor</li>
                                <li><strong>Reiniciar Apache:</strong> En XAMPP, haz clic en <strong>Stop</strong> y luego <strong>Start</strong> en Apache</li>
                                <li><strong>Probar:</strong> Intenta la importación nuevamente</li>
                            </ol>
                            <p className="mt-3 text-xs">💡 <strong>Nota:</strong> Después de estos pasos, podrás importar archivos Excel (.xlsx) correctamente.</p>
                        </div>
                    </div>
                )}
            </div>

            <div className="space-y-6">
                {/* Información del formato */}
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-4">
                    <h3 className="font-semibold text-blue-800 mb-3">📋 Estructura Jerárquica Simplificada:</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <h4 className="font-medium text-gray-800">📝 Detección por Contenido:</h4>
                            <ul className="text-sm space-y-1">
                                <li className="flex items-center">
                                    <span className="w-4 h-4 bg-green-500 rounded mr-2"></span>
                                    <strong>🟢 Familia:</strong> "familia [nombre]" (ej: "familia bebidas")
                                </li>
                                <li className="flex items-center">
                                    <span className="w-4 h-4 bg-blue-500 rounded mr-2"></span>
                                    <strong>🔵 Rubro:</strong> "rubro [nombre]" (ej: "rubro AGUA")
                                </li>
                                <li className="flex items-center">
                                    <span className="w-4 h-4 bg-orange-500 rounded mr-2"></span>
                                    <strong>🟠 Productos:</strong> Van directamente a los rubros
                                </li>
                            </ul>
                        </div>
                        <div className="space-y-2">
                            <h4 className="font-medium text-gray-800">📊 Estructura de Datos:</h4>
                            <ul className="text-sm space-y-1">
                                <li>• <strong>Columna A:</strong> Código (números) o Categoría (texto)</li>
                                <li>• <strong>Columna B:</strong> Descripción del producto</li>
                                <li>• <strong>Columna F:</strong> Precio del producto</li>
                                <li>• Los productos se asignan directamente a los rubros (sin subrubros)</li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Ejemplo de estructura */}
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <h4 className="font-medium text-gray-800 mb-2">📝 Ejemplo de Estructura:</h4>
                    <div className="text-sm text-gray-600 space-y-2">
                        <div>
                            <h5 className="font-medium text-gray-700 mb-1">🏷️ Estructura Simplificada</h5>
                            <div className="space-y-1">
                                <div className="bg-green-100 p-2 rounded">🟢 familia bebidas (Familia - contiene "familia")</div>
                                <div className="ml-4 bg-blue-100 p-2 rounded">🔵 rubro AGUA (Rubro - contiene "rubro")</div>
                                <div className="ml-8 bg-orange-100 p-2 rounded border">📦 2677 | AGUA CELLIER 2,00 LT | $4669.5 (Producto directo al rubro)</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Selección de archivo */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Seleccionar archivo Excel
                    </label>
                    <input
                        id="archivo-rubros"
                        type="file"
                        accept=".xlsx,.xls"
                        onChange={handleArchivoChange}
                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                    {archivo && (
                        <p className="mt-2 text-sm text-green-600">
                            ✅ Archivo seleccionado: {archivo.name}
                        </p>
                    )}
                </div>

                {/* Acción para duplicados */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Acción para productos duplicados
                    </label>
                    <select
                        value={duplicadosAccion}
                        onChange={(e) => setDuplicadosAccion(e.target.value)}
                        className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="actualizar">Actualizar productos existentes</option>
                        <option value="omitir">Omitir productos duplicados</option>
                    </select>
                </div>

                {/* Botón de importar */}
                <div>
                    <button
                        onClick={handleImportar}
                        disabled={!archivo || importando}
                        className={`w-full py-3 px-4 rounded-md font-medium text-white ${
                            !archivo || importando
                                ? 'bg-gray-400 cursor-not-allowed'
                                : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700'
                        }`}
                    >
                        {importando ? (
                            <span className="flex items-center justify-center">
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Importando...
                            </span>
                        ) : (
                                                         '🏗️ Importar Estructura Completa del Catálogo'
                        )}
                    </button>
                </div>

                {/* Mensaje de error */}
                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                        <p className="text-red-700">{error}</p>
                    </div>
                )}

                {/* Resultado de la importación */}
                {resultado && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <h3 className="font-semibold text-green-800 mb-3">
                            ✅ Importación Completada
                        </h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div className="text-center">
                                <div className="text-2xl font-bold text-green-600">
                                    {resultado.importados}
                                </div>
                                <div className="text-green-700">Productos Importados</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-blue-600">
                                    {resultado.actualizados}
                                </div>
                                <div className="text-blue-700">Productos Actualizados</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-red-600">
                                    {resultado.familias_creadas}
                                </div>
                                <div className="text-red-700">Familias Creadas</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-blue-600">
                                    {resultado.rubros_creados}
                                </div>
                                <div className="text-blue-700">Rubros Creados</div>
                            </div>
                        </div>
                        
                        {resultado.errores && resultado.errores.length > 0 && (
                            <div className="mt-4">
                                <h4 className="font-medium text-red-800 mb-2">Errores encontrados:</h4>
                                <ul className="text-sm text-red-700 space-y-1">
                                    {resultado.errores.map((error, index) => (
                                        <li key={index}>• {error}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ImportProductosConRubros;

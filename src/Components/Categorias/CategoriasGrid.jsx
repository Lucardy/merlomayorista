import React, { useState, useEffect } from 'react';
import { categoriasService } from '../../services/api';
import './CategoriasGrid.css';

const CategoriasGrid = () => {
    const [categorias, setCategorias] = useState([]);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchCategorias = async () => {
            try {
                        const response = await categoriasService.listar();
                
                // Verificar diferentes formatos de respuesta
                if (response.data.status === 'success' && response.data.data) {
                    setCategorias(response.data.data);
                } else if (response.data.success && response.data.data) {
                    setCategorias(response.data.data);
                } else {
                    console.error('Formato de respuesta no esperado:', response.data);
                    setError('Error al cargar las categorías');
                }
            } catch (err) {
                console.error('Error al cargar categorías:', err);
                setError('Error al cargar las categorías');
            }
        };

        fetchCategorias();
    }, []);



    if (error) {
        console.error('Error en el componente:', error);
        return <div className="error">{error}</div>;
    }

    return (
        <div className="categorias-grid-container">
            {categorias.length === 0 ? (
                <p>No hay categorías disponibles</p>
            ) : (
                <div className="categorias-grid">
                    {categorias.map((categoria) => (
                        <div key={categoria.id} className="categoria-card">
                            <div className="categoria-info">
                                <h3>{categoria.nombre}</h3>
                                {categoria.descripcion && (
                                    <p className="descripcion">{categoria.descripcion}</p>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default CategoriasGrid; 
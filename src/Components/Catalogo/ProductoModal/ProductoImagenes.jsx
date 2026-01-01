import React, { useState } from 'react';
import ProductoEstado from './ProductoEstado';
import './ProductoImagenes.css';

const MINIATURAS_VISIBLES = 5; // Número de miniaturas visibles a la vez

const ProductoImagenes = ({ 
    producto, 
    imagenActual, 
    imagenCargada, 
    imagenesProducto, 
    handleImagenLoad, 
    handleImagenError, 
    cambiarImagen, 
    siguienteImagen, 
    imagenAnterior 
}) => {
    const [miniaturaInicio, setMiniaturaInicio] = useState(0);
    const totalMiniaturas = imagenesProducto.length;

    // Calcular el grupo de miniaturas visibles
    let inicio = miniaturaInicio;
    let fin = inicio + MINIATURAS_VISIBLES;
    if (imagenActual < inicio) {
        inicio = imagenActual;
        fin = inicio + MINIATURAS_VISIBLES;
    } else if (imagenActual >= fin) {
        inicio = imagenActual - MINIATURAS_VISIBLES + 1;
        fin = imagenActual + 1;
    }
    if (fin > totalMiniaturas) {
        fin = totalMiniaturas;
        inicio = Math.max(0, fin - MINIATURAS_VISIBLES);
    }
    const miniaturasVisibles = imagenesProducto.slice(inicio, fin);

    // Navegación de miniaturas
    const handlePrevMiniaturas = () => {
        setMiniaturaInicio(prev => Math.max(0, prev - MINIATURAS_VISIBLES));
    };
    const handleNextMiniaturas = () => {
        setMiniaturaInicio(prev =>
            Math.min(totalMiniaturas - MINIATURAS_VISIBLES, prev + MINIATURAS_VISIBLES)
        );
    };

    // Asegurar que el grupo visible siga al seleccionado
    React.useEffect(() => {
        if (imagenActual < inicio) {
            setMiniaturaInicio(imagenActual);
        } else if (imagenActual >= fin) {
            setMiniaturaInicio(imagenActual - MINIATURAS_VISIBLES + 1);
        }
    }, [imagenActual, inicio, fin]);

    return (
        <div className="pm-img-col">
            <div className={`pm-img-main-wrap${imagenCargada ? ' loaded' : ''}`}>
                <img
                    className={`pm-img-main${imagenCargada ? ' loaded' : ''}`}
                    src={imagenesProducto[imagenActual]}
                    alt={producto.nombre}
                    onLoad={() => handleImagenLoad(imagenActual)}
                    onError={() => handleImagenError(imagenActual)}
                />
                {/* Cartel de estado del producto */}
                <ProductoEstado estado={producto.estado} />
                {/* Navegación con flechas */}
                {imagenesProducto.length > 1 && (
                    <>
                        <button 
                            className="pm-nav-btn pm-nav-prev"
                            onClick={imagenAnterior}
                            aria-label="Imagen anterior"
                        >
                            ‹
                        </button>
                        <button 
                            className="pm-nav-btn pm-nav-next"
                            onClick={siguienteImagen}
                            aria-label="Siguiente imagen"
                        >
                            ›
                        </button>
                    </>
                )}
            </div>
            {/* Miniaturas con navegación por grupos */}
            {imagenesProducto.length > 1 && (
                <div className="pm-thumbs-wrap">
                    {inicio > 0 && (
                        <button className="pm-thumbs-arrow pm-thumbs-prev" onClick={handlePrevMiniaturas} aria-label="Miniaturas anteriores">‹</button>
                    )}
                    <div className="pm-thumbs no-scroll">
                        {miniaturasVisibles.map((img, idx) => {
                            const realIdx = inicio + idx;
                            return (
                                <img
                                    key={realIdx}
                                    src={img}
                                    alt={`Miniatura ${realIdx + 1}`}
                                    className={`pm-thumb${realIdx === imagenActual ? ' active' : ''}`}
                                    onClick={() => cambiarImagen(realIdx)}
                                    onLoad={() => handleImagenLoad(realIdx)}
                                    onError={() => handleImagenError(realIdx)}
                                />
                            );
                        })}
                    </div>
                    {fin < totalMiniaturas && (
                        <button className="pm-thumbs-arrow pm-thumbs-next" onClick={handleNextMiniaturas} aria-label="Miniaturas siguientes">›</button>
                    )}
                </div>
            )}
            {/* Indicador de imagen actual */}
            {imagenesProducto.length > 1 && (
                <div className="pm-indicator">
                    {imagenActual + 1} / {imagenesProducto.length}
                </div>
            )}
        </div>
    );
};

export default ProductoImagenes; 
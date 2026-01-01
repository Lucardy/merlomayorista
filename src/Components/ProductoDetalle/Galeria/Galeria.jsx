import React from 'react';
import { buildImageUrl } from '../../../config/api';

const Galeria = ({ imagenPrincipal, imagenes = [], nombre, estado, imagenActual, setImagenActual }) => {
  return (
    <div className="producto-detalle-galeria">
      <div className="imagen-principal">
        {imagenPrincipal ? (
          <img src={imagenPrincipal} alt={nombre} className="producto-imagen-principal" />
        ) : (
          <div className="producto-sin-imagen-detalle">
            <span>Sin imagen</span>
          </div>
        )}
        {estado === 'stock-bajo' && (<span className="stock-bajo-badge">Stock Bajo</span>)}
        {estado === 'sin-stock' && (<span className="sin-stock-badge">Sin Stock</span>)}
        {estado === 'inactivo' && (<span className="sin-stock-badge">Sin Stock</span>)}
      </div>
      {imagenes.length > 1 && (
        <div className="imagenes-miniaturas">
          {imagenes.map((imagen, index) => (
            <img
              key={index}
              src={buildImageUrl(imagen.ruta)}
              alt={`${nombre} - Imagen ${index + 1}`}
              className={`miniatura ${index === imagenActual ? 'activa' : ''}`}
              onClick={() => setImagenActual(index)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Galeria;



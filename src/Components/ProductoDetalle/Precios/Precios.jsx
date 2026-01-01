import React from 'react';
import { PRODUCTO_PRECIO, PRODUCTO_PRECIO_OFERTA, PRODUCTO_PRECIO_TRANSFERENCIA, PRODUCTO_CODIGO } from '../../../constants/productos';
import { esProductoPesable, obtenerPesoProducto } from '../../../config/productosPesables';
import { useCanViewPrices } from '../../../hooks/useCanViewPrices';

const Precios = ({ producto }) => {
  if (!producto) return null;
  
  const canViewPrices = useCanViewPrices();
  
  // Si el usuario no puede ver precios, mostrar mensaje de login
  if (!canViewPrices) {
    return (
      <div className="pd-precios">
        <div className="pd-precio-no-disponible">
          <span className="pd-precio-login-texto">
            Precios disponibles para comercios
          </span>
        </div>
      </div>
    );
  }
  
  const precio = producto[PRODUCTO_PRECIO];
  const oferta = producto[PRODUCTO_PRECIO_OFERTA];
  const transferencia = producto[PRODUCTO_PRECIO_TRANSFERENCIA];
  const codigoProducto = producto[PRODUCTO_CODIGO];
  const tieneOferta = oferta && oferta > 0;
  const tieneTransferencia = transferencia && transferencia > 0;
  const esPesable = codigoProducto ? esProductoPesable(codigoProducto) : false;
  const infoPeso = esPesable ? obtenerPesoProducto(codigoProducto) : null;
  
  // Para productos pesables, mostrar el precio base (oferta o normal)
  let precioAMostrar = tieneOferta ? oferta : precio;
  
  return (
    <div className="pd-precios">
      {tieneOferta ? (
        <div className="pd-precio-oferta">
          <span className="pd-precio-original tachado">$ {precio.toLocaleString()}</span>
          <span className="pd-precio-actual">$ {precioAMostrar.toLocaleString()}</span>
        </div>
      ) : (
        <div className="pd-precio-normal">
          <span className="pd-precio-actual">$ {precioAMostrar.toLocaleString()}</span>
        </div>
      )}
      
      {/* Información de precio por kilogramo para productos pesables */}
      {esPesable && (
        <div className="pd-peso-info">
          <span className="pd-peso-precio-base">
            <strong>Valor por Kilogramo:</strong> $ {precioAMostrar.toLocaleString()}
          </span>
          <span className="pd-peso-nota">
            Peso aproximado del producto: {infoPeso.peso} kg
          </span>
        </div>
      )}
      
      {tieneTransferencia && (
        <div className="pd-precio-transferencia">
          <span className="pd-transferencia-texto">Abonando por transferencia $ {transferencia.toLocaleString()}</span>
        </div>
      )}
    </div>
  );
};

export default Precios;



import { useCanViewPrices } from '../../../hooks/useCanViewPrices';
import './CarritoResumen.css';

const CarritoResumen = ({ subtotal = 0, envio = 0, total = 0 }) => {
    const canViewPrices = useCanViewPrices();

    return (
        <div className="carrito-resumen">
            <h2 className="resumen-titulo">Resumen del Pedido</h2>
            <div className="resumen-linea">
                <span>Subtotal</span>
                <span>
                    {!canViewPrices ? (
                        <span className="carrito-precio-login-texto">
                            Precios disponibles para comercios
                        </span>
                    ) : (
                        `$${subtotal.toLocaleString('es-AR')}`
                    )}
                </span>
            </div>
            <div className="resumen-total">
                <span>Total</span>
                <span className="resumen-total-valor">
                    {!canViewPrices ? (
                        <span className="carrito-precio-login-texto">
                            Precios disponibles para comercios
                        </span>
                    ) : (
                        `$${total.toLocaleString('es-AR')}`
                    )}
                </span>
            </div>
        </div>
    );
};

export default CarritoResumen; 
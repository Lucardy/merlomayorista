import React, { useState } from 'react';
import { useToast } from '../../../context/ToastContext';
import Button from '../Button/Button';
import './AgregarAlCarrito.css';

const AgregarAlCarrito = ({ producto, onAgregar, disabled = false }) => {
    const [cantidad, setCantidad] = useState(1);
    const [error, setError] = useState('');
    const { showSuccess } = useToast();

    const incrementarCantidad = () => {
        setCantidad(prev => prev + 1);
        setError('');
    };

    const decrementarCantidad = () => {
        if (cantidad > 1) {
            setCantidad(prev => prev - 1);
            setError('');
        }
    };

    const handleAgregar = () => {
        onAgregar(producto, cantidad);
        showSuccess(`${cantidad} ${cantidad === 1 ? 'unidad' : 'unidades'} de "${producto.nombre}" agregada${cantidad === 1 ? '' : 's'} al carrito`);

        // Resetear formulario
        setCantidad(1);
        setError('');
    };

    return (
        <div className="agregar-al-carrito">
            {error && <div className="agregar-error">{error}</div>}

            <div className="agregar-controls">
                <div className="cantidad-controls">
                    <Button
                        onClick={decrementarCantidad}
                        disabled={cantidad <= 1}
                        variant="outline"
                        size="small"
                        className="cantidad-btn"
                        aria-label="Disminuir cantidad"
                    >
                        −
                    </Button>
                    <span className="cantidad-valor">{cantidad}</span>
                    <Button
                        onClick={incrementarCantidad}
                        variant="outline"
                        size="small"
                        className="cantidad-btn"
                        aria-label="Aumentar cantidad"
                    >
                        +
                    </Button>
                </div>

                <Button
                    onClick={handleAgregar}
                    disabled={disabled}
                    variant="primary"
                    size="small"
                    className="agregar-boton"
                    icon="🛒"
                >
                    Agregar al Carrito
                </Button>
            </div>
        </div>
    );
};

export default AgregarAlCarrito; 
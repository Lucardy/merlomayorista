import React, { useEffect, useState } from 'react';
import Button from '../../UI/Button/Button';
import { FaWhatsapp, FaCopy, FaCheck } from 'react-icons/fa';
import './CarritoBotonesAccion.css';

const CarritoBotonesAccion = ({ onWhatsApp, onCopiar, disabled, copiado }) => {
    const [countdown, setCountdown] = useState(0);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        try {
            const byWidth = window?.matchMedia && window.matchMedia('(max-width: 900px)')?.matches;
            const byUA = /Mobi|Android/i.test(navigator.userAgent);
            setIsMobile(Boolean(byWidth || byUA));
        } catch (_) {
            setIsMobile(false);
        }
    }, []);

    useEffect(() => {
        if (countdown <= 0) return;
        const id = setInterval(() => setCountdown((c) => (c <= 1 ? 0 : c - 1)), 1000);
        return () => clearInterval(id);
    }, [countdown]);

    const handleWhatsApp = () => {
        onWhatsApp?.();
        if (isMobile) setCountdown(3);
    };

    return (
        <div className="botones-accion-rediseñado">
            <div className="boton-wrap">
                <Button
                    onClick={handleWhatsApp}
                    disabled={disabled}
                    color="success"
                    size="lg"
                    className="boton-carrito boton-whatsapp"
                    icon={<FaWhatsapp />}
                    aria-label="Enviar pedido por WhatsApp"
                >
                    Enviar por WhatsApp
                </Button>
                {countdown > 0 && (
                    <div className="float-indicator whatsapp" role="status" aria-live="polite">
                        Abriendo WhatsApp… {countdown}
                    </div>
                )}
            </div>
            <div className="boton-wrap">
                <Button
                    onClick={onCopiar}
                    disabled={disabled}
                    color={copiado ? "success" : "secondary"}
                    size="lg"
                    className={`boton-carrito boton-copiar${copiado ? ' copiado' : ''}`}
                    icon={copiado ? <FaCheck /> : <FaCopy />}
                    aria-label={copiado ? "Pedido copiado" : "Copiar pedido"}
                    type="button"
                >
                    {copiado ? '¡Copiado!' : 'Copiar Pedido'}
                </Button>
                {copiado && (
                    <div className="float-indicator success" role="status" aria-live="polite">
                        <FaCheck /> Copiado
                    </div>
                )}
            </div>
        </div>
    );
};

export default CarritoBotonesAccion; 
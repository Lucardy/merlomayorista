import React, { useState, useEffect, useRef } from 'react';
import { FaQuoteLeft, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import './Testimonios.css';

const Testimonios = () => {
    const testimonios = [
        {
            nombre: "Pablo QQT",
            cargo: "Cliente",
            texto: "Tiene pocas cosas pero a buen precio, se puede comprar por unidad, acepta todos los medios de pago. Recomendado. Excelente servicio al cliente."
        },
        {
            nombre: "Maria Laura Calvete",
            cargo: "Cliente",
            texto: "La atención de los empleados es muy buena: siempre con buena onda. Los productos, buenos precios. Me gustaría que hubiera más variedad pero entiendo lo difícil que es esta época."
        },
        {
            nombre: "Johanna M",
            cargo: "Cliente",
            texto: "Excelente atención, lugar renovado, precios accesibles. Aceptan tarjetas de crédito, mercado pago. Lo recomiendo!"
        },
        {
            nombre: "Carlos Loeschbor",
            cargo: "Cliente",
            texto: "Muy completo, cómodo, espacioso, buen surtido de mercadería. Precios muy buenos y excelente atención."
        },
        {
            nombre: "Angel Barrano",
            cargo: "Cliente",
            texto: "Muy buena atención, un mayorista de comestible muy nuevo, pero está creciendo muy rápido, precios muy accesibles, lo recomiendo."
        },
        {
            nombre: "Ignacio Duhalde",
            cargo: "Cliente",
            texto: "Excelentes precios, muy buena atención, se pueden hacer compras minoristas también."
        }
    ];

    const [testimonioActual, setTestimonioActual] = useState(0);
    const [isHovering, setIsHovering] = useState(false);
    const intervalRef = useRef(null);

    const AUTO_INTERVAL_MS = 5000; // 5 segundos entre cada testimonio

    const siguienteTestimonio = () => {
        setTestimonioActual((prev) => (prev + 1) % testimonios.length);
        // Reiniciar el timer cuando se navega manualmente
        if (!isHovering) {
            stopAutoAdvance();
            startAutoAdvance();
        }
    };

    const anteriorTestimonio = () => {
        setTestimonioActual((prev) => (prev - 1 + testimonios.length) % testimonios.length);
        // Reiniciar el timer cuando se navega manualmente
        if (!isHovering) {
            stopAutoAdvance();
            startAutoAdvance();
        }
    };

    // Función para iniciar el auto-avance
    const startAutoAdvance = () => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
        }
        intervalRef.current = setInterval(() => {
            siguienteTestimonio();
        }, AUTO_INTERVAL_MS);
    };

    // Función para detener el auto-avance
    const stopAutoAdvance = () => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
    };

    // Efecto para manejar el auto-avance
    useEffect(() => {
        if (!isHovering) {
            startAutoAdvance();
        } else {
            stopAutoAdvance();
        }

        // Cleanup al desmontar el componente
        return () => {
            stopAutoAdvance();
        };
    }, [isHovering]);

    // Efecto para reiniciar el timer cuando cambia el testimonio manualmente
    useEffect(() => {
        if (!isHovering) {
            stopAutoAdvance();
            startAutoAdvance();
        }
    }, [testimonioActual]);

    return (
        <section className="testimonios-section" id="testimonios">
            <div className="testimonios-container">
                <div className="testimonios-header">
                    <h2>Lo que dicen nuestros clientes</h2>
                    <p>Experiencias reales de quienes confían en nosotros</p>
                </div>

                <div 
                    className="testimonios-carousel"
                    onMouseEnter={() => setIsHovering(true)}
                    onMouseLeave={() => setIsHovering(false)}
                >
                    <button className="carousel-button prev" onClick={anteriorTestimonio}>
                        <FaChevronLeft />
                    </button>

                    <div className="testimonio-card">
                        <FaQuoteLeft className="quote-icon" />
                        <p className="testimonio-text">{testimonios[testimonioActual].texto}</p>
                        <div className="testimonio-info">
                            <div className="testimonio-details">
                                <h3>{testimonios[testimonioActual].nombre}</h3>
                                <p>{testimonios[testimonioActual].cargo}</p>
                            </div>
                        </div>
                    </div>

                    <button className="carousel-button next" onClick={siguienteTestimonio}>
                        <FaChevronRight />
                    </button>
                </div>

                <div className="testimonios-dots">
                    {testimonios.map((_, index) => (
                        <button
                            key={index}
                            className={`dot ${index === testimonioActual ? 'active' : ''}`}
                            onClick={() => {
                                setTestimonioActual(index);
                                // Reiniciar el timer cuando se hace clic en un dot
                                if (!isHovering) {
                                    stopAutoAdvance();
                                    startAutoAdvance();
                                }
                            }}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Testimonios; 
import React, { useEffect, useState, useRef } from 'react';
import './MarcasCarousel.css';

// Importar todas las imágenes de marcas
import marca1 from '../../../assets/marcas/WhatsApp Image 2025-08-12 at 4.18.27 PM (1).jpeg';
import marca2 from '../../../assets/marcas/WhatsApp Image 2025-08-12 at 4.18.27 PM (2).jpeg';
import marca3 from '../../../assets/marcas/WhatsApp Image 2025-08-12 at 4.18.27 PM (3).jpeg';
import marca4 from '../../../assets/marcas/WhatsApp Image 2025-08-12 at 4.18.27 PM (4).jpeg';
import marca5 from '../../../assets/marcas/WhatsApp Image 2025-08-12 at 4.18.27 PM (5).jpeg';
import marca6 from '../../../assets/marcas/WhatsApp Image 2025-08-12 at 4.18.27 PM (6).jpeg';
import marca7 from '../../../assets/marcas/WhatsApp Image 2025-08-12 at 4.18.27 PM.jpeg';
import marca8 from '../../../assets/marcas/WhatsApp Image 2025-08-12 at 4.18.28 PM (1).jpeg';
import marca9 from '../../../assets/marcas/WhatsApp Image 2025-08-12 at 4.18.28 PM (2).jpeg';
import marca10 from '../../../assets/marcas/WhatsApp Image 2025-08-12 at 4.18.28 PM.jpeg';

const MarcasCarousel = () => {
    const [isPaused, setIsPaused] = useState(false);
    const carouselRef = useRef(null);
    const animationRef = useRef(null);
    const positionRef = useRef(0);
    const lastTimeRef = useRef(0);

    // Array con todas las marcas
    const marcas = [
        { id: 1, image: marca1, name: 'Marca 1' },
        { id: 2, image: marca2, name: 'Marca 2' },
        { id: 3, image: marca3, name: 'Marca 3' },
        { id: 4, image: marca4, name: 'Marca 4' },
        { id: 5, image: marca5, name: 'Marca 5' },
        { id: 6, image: marca6, name: 'Marca 6' },
        { id: 7, image: marca7, name: 'Marca 7' },
        { id: 8, image: marca8, name: 'Marca 8' },
        { id: 9, image: marca9, name: 'Marca 9' },
        { id: 10, image: marca10, name: 'Marca 10' },
    ];

    // Duplicar las marcas para crear un efecto infinito
    const marcasDuplicadas = [...marcas, ...marcas, ...marcas];

    // Función de animación optimizada con velocidad constante
    const animate = (currentTime) => {
        if (!isPaused && carouselRef.current) {
            // Calcular el tiempo transcurrido desde el último frame
            const deltaTime = currentTime - lastTimeRef.current;
            
            // Solo actualizar si ha pasado suficiente tiempo (controlar velocidad)
            if (deltaTime >= 16) { // ~60fps
                // Velocidad constante: 0.05% por 16ms
                positionRef.current += 0.05;
                
                            // Resetear cuando llegue al final (bucle infinito perfecto)
            if (positionRef.current >= 100) {
                positionRef.current = 0;
            }
                
                // Aplicar transformación directamente al DOM
                carouselRef.current.style.transform = `translateX(-${positionRef.current}%)`;
                
                lastTimeRef.current = currentTime;
            }
        }
        
        animationRef.current = requestAnimationFrame(animate);
    };

    useEffect(() => {
        // Inicializar el tiempo
        lastTimeRef.current = performance.now();
        
        // Iniciar animación
        animationRef.current = requestAnimationFrame(animate);
        
        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, [isPaused]);

    const handleMouseEnter = () => {
        setIsPaused(true);
    };

    const handleMouseLeave = () => {
        setIsPaused(false);
    };

    return (
        <section className="marcas-carousel-section">
            <div className="marcas-container">
                <div className="marcas-header">
                    <h2 className="marcas-title">Marcas que Trabajamos</h2>
                    <p className="marcas-subtitle">
                        Distribuimos las mejores marcas del mercado con calidad garantizada
                    </p>
                </div>
                
                <div 
                    className="marcas-carousel-container"
                    onMouseEnter={handleMouseEnter}
                    onMouseLeave={handleMouseLeave}
                >
                    <div className="marcas-carousel-wrapper">
                        <div 
                            className="marcas-carousel"
                            ref={carouselRef}
                        >
                            {marcasDuplicadas.map((marca, index) => (
                                <div key={`${marca.id}-${index}`} className="marca-item">
                                    <img 
                                        src={marca.image} 
                                        alt={marca.name}
                                        className="marca-logo"
                                        loading="lazy"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default MarcasCarousel;

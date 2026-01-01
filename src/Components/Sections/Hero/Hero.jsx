import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../UI/Button/Button';
import portada2 from '../../../assets/portada2.jpeg';
import './Hero.css';

const Hero = () => {
    const navigate = useNavigate();
    const [isTextAnimated, setIsTextAnimated] = useState(false);

    // Animación del texto al cargar
    useEffect(() => {
        const timer = setTimeout(() => {
            setIsTextAnimated(true);
        }, 100);
        return () => clearTimeout(timer);
    }, []);

    return (
        <section className="hero" id="inicio">
            {/* Imagen de fondo */}
            <div className="hero-image">
                <img 
                    src={portada2} 
                    alt="Portada MERLO Mayorista - Imagen de fondo" 
                    className="hero-bg"
                />
            </div>
            
            <div className="hero-content">
                <div className={`hero-text ${isTextAnimated ? 'hero-text-animated' : ''}`}>
                    <h1 className="hero-title sr-only">MERLO MAYORISTA</h1>
                    <div className="hero-logo-container">
                        <img 
                            src="/logo-merlo.png" 
                            alt="MERLO Mayorista" 
                            className="hero-logo"
                        />
                    </div>
                    <Button 
                        color="primary" 
                        size="lg" 
                        onClick={() => navigate('/productos')}
                        className="hero-button"
                    >
                        VER CATÁLOGO
                    </Button>
                </div>
            </div>
        </section>
    );
};

export default Hero; 
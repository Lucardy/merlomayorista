import React from 'react';
import './Ubicacion.css';

const Ubicacion = () => {
    const handleMapClick = () => {
        window.open('https://maps.app.goo.gl/oRPBpLwdXntKWGzS7', '_blank');
    };

    return (
        <section className="ubicacion-section" id="ubicacion">
            <div className="ubicacion-container">
                <div className="ubicacion-header">
                    <h2>Nuestra Ubicación</h2>
                    <p>Encontranos fácilmente al final de la Avenida Carlos Gardel en Merlo</p>
                </div>

                <div className="mapa-container" onClick={handleMapClick} role="button" tabIndex={0} onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleMapClick();
                    }
                }}>
                    <iframe 
                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3370.336295360528!2d-64.999645123352!3d-32.35652294232965!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x95d2e5fee7e10d59%3A0xc2e5fd14f6e9ee86!2sMerlo%20Mayorista!5e0!3m2!1ses-419!2sar!4v1755126108862!5m2!1ses-419!2sar" 
                        width="100%" 
                        height="500" 
                        style={{ border: 0 }} 
                        allowFullScreen="" 
                        loading="lazy" 
                        referrerPolicy="no-referrer-when-downgrade"
                        title="Ubicación de Merlo Mayorista"
                        aria-label="Mapa de ubicación de Merlo Mayorista"
                    ></iframe>
                    <div className="mapa-overlay">
                        <div className="mapa-overlay-content">
                            <span>Haz clic para abrir en Google Maps</span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Ubicacion; 
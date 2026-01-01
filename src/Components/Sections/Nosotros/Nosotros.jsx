import React from 'react';
import './Nosotros.css';

const Nosotros = () => {
    return (
        <section className="nosotros-section" id="nosotros">
            <div className="nosotros-container">
                <div className="nosotros-header">
                    <h2>Nuestra Historia</h2>
                    <p className="nosotros-subtitle">Más de 10 años brindando soluciones tecnológicas</p>
                </div>
                
                <div className="nosotros-content">
                    <div className="nosotros-image">
                        <img src="/images/about-us.jpg" alt="Nuestro equipo" />
                    </div>
                    
                    <div className="nosotros-text">
                        <h3>¿Quiénes Somos?</h3>
                        <p>
                            Somos una empresa líder en el sector tecnológico, especializada en brindar soluciones 
                            integrales para empresas y particulares. Nuestro compromiso con la calidad y la 
                            innovación nos ha permitido crecer y mantenernos a la vanguardia del mercado.
                        </p>
                        
                        <h3>Nuestra Misión</h3>
                        <p>
                            Proporcionar soluciones tecnológicas de alta calidad que impulsen el crecimiento 
                            y la eficiencia de nuestros clientes, manteniendo siempre los más altos estándares 
                            de servicio y atención al cliente.
                        </p>
                        
                        <div className="nosotros-stats">
                            <div className="stat-item">
                                <span className="stat-number">10+</span>
                                <span className="stat-label">Años de Experiencia</span>
                            </div>
                            <div className="stat-item">
                                <span className="stat-number">1000+</span>
                                <span className="stat-label">Clientes Satisfechos</span>
                            </div>
                            <div className="stat-item">
                                <span className="stat-number">50+</span>
                                <span className="stat-label">Productos</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Nosotros; 
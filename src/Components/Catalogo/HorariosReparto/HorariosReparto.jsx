import React, { useState } from 'react';
import './HorariosReparto.css';

const HorariosReparto = () => {

    const horariosReparto = [
        {
            dia: 'Lunes',
            zonas: ['Merlo Centro', 'Concarán'],
            color: '#066837'
        },
        {
            dia: 'Martes',
            zonas: ['Merlo zona Norte / Centro', 'La Ramada', 'Las Chacras', 'Cortaderas'],
            color: '#066837'
        },
        {
            dia: 'Miércoles',
            zonas: ['Merlo zona Rincón / Centro', 'Santa Rosa del Conlara', 'Tilisarao'],
            color: '#066837'
        },
        {
            dia: 'Jueves',
            zonas: ['Merlo barrio San Agustín / Centro', 'La Paz', 'Papagayos', 'Villa Larca', 'Los Molles'],
            color: '#066837'
        },
        {
            dia: 'Viernes',
            zonas: ['Merlo Centro', 'Santa Rosa del Conlara', 'Carpintería'],
            color: '#066837'
        },
        {
            dia: 'Sábados',
            zonas: ['Merlo Centro'],
            color: '#066837'
        }
    ];

    const getDiaActual = () => {
        const dias = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
        return dias[new Date().getDay()];
    };

    const diaActual = getDiaActual();

    return (
        <div className="horarios-reparto-container">
            <div className="horarios-reparto-title">
                <h2>🚚 Horarios y Zonas de Reparto</h2>
                <p>Conocé cuándo y dónde realizamos las entregas</p>
                <div className="dia-actual">
                    <i className="fas fa-calendar-check"></i>
                    <span>Hoy es <strong>{diaActual}</strong></span>
                </div>
            </div>

            <div className="horarios-reparto-grid">
                {horariosReparto.map((horario, index) => (
                    <div 
                        key={index}
                        className={`horario-card ${diaActual === horario.dia ? 'hoy' : ''}`}
                        style={{ '--card-color': horario.color }}
                    >
                        <div className="horario-dia">
                            <h3>{horario.dia}</h3>
                            <div className="horario-icon">
                                <i className="fas fa-calendar-day"></i>
                                {diaActual === horario.dia && (
                                    <span className="badge-hoy">HOY</span>
                                )}
                            </div>
                        </div>
                        
                        <div className="horario-zonas">
                            {horario.zonas.map((zona, zonaIndex) => (
                                <div key={zonaIndex} className="zona-item">
                                    <i className="fas fa-map-marker-alt"></i>
                                    <span>{zona}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default HorariosReparto;

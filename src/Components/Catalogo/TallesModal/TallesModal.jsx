import React from 'react';
import { FaTimes } from 'react-icons/fa';
import './TallesModal.css';

const TallesModal = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
        <div className="talles-modal-overlay" onClick={onClose}>
            <div className="talles-modal" onClick={(e) => e.stopPropagation()}>
                <button className="talles-modal-close-btn" onClick={onClose}>
                    <FaTimes />
                </button>

                <div className="talles-modal-content">
                    <h2 className="talles-modal-titulo">Guía de Talles</h2>
                    
                    <div className="talles-guia">
                        <div className="talles-seccion">
                            <h3>¿Cómo medir tu talle?</h3>
                            <ol>
                                <li><strong>Pecho:</strong> Mide alrededor de la parte más ancha de tu pecho, manteniendo la cinta métrica horizontal.</li>
                                <li><strong>Cintura:</strong> Mide alrededor de tu cintura natural, donde normalmente usas el cinturón.</li>
                                <li><strong>Cadera:</strong> Mide alrededor de la parte más ancha de tus caderas.</li>
                                <li><strong>Largo:</strong> Mide desde el hombro hasta donde quieres que termine la prenda.</li>
                            </ol>
                        </div>

                        <div className="talles-seccion">
                            <h3>Tabla de Conversión</h3>
                            <div className="talles-tabla">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Talle</th>
                                            <th>Pecho (cm)</th>
                                            <th>Cintura (cm)</th>
                                            <th>Cadera (cm)</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td>XS</td>
                                            <td>80-85</td>
                                            <td>65-70</td>
                                            <td>85-90</td>
                                        </tr>
                                        <tr>
                                            <td>S</td>
                                            <td>85-90</td>
                                            <td>70-75</td>
                                            <td>90-95</td>
                                        </tr>
                                        <tr>
                                            <td>M</td>
                                            <td>90-95</td>
                                            <td>75-80</td>
                                            <td>95-100</td>
                                        </tr>
                                        <tr>
                                            <td>L</td>
                                            <td>95-100</td>
                                            <td>80-85</td>
                                            <td>100-105</td>
                                        </tr>
                                        <tr>
                                            <td>XL</td>
                                            <td>100-105</td>
                                            <td>85-90</td>
                                            <td>105-110</td>
                                        </tr>
                                        <tr>
                                            <td>XXL</td>
                                            <td>105-110</td>
                                            <td>90-95</td>
                                            <td>110-115</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className="talles-seccion">
                            <h3>Consejos importantes</h3>
                            <ul>
                                <li>Mide sobre ropa ligera, no sobre abrigos o prendas gruesas.</li>
                                <li>Mantén la cinta métrica ajustada pero no apretada.</li>
                                <li>Si estás entre dos talles, te recomendamos el talle más grande.</li>
                                <li>Las medidas pueden variar según el fabricante.</li>
                            </ul>
                        </div>

                        <div className="talles-seccion">
                            <h3>¿Necesitas ayuda?</h3>
                            <p>Si tienes dudas sobre tu talle, no dudes en contactarnos. Nuestro equipo estará encantado de ayudarte a encontrar el talle perfecto.</p>
                            <div className="talles-contacto">
                                <p><strong>WhatsApp:</strong> +54 9 2656 40-9194</p>
                                <p><strong>Email:</strong> info@tuempresa.com</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TallesModal; 
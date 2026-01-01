import React, { useState } from 'react';
import { FaPhone, FaMapMarkerAlt, FaClock, FaWhatsapp, FaEnvelope } from 'react-icons/fa';
import './Contacto.css';

const Contacto = () => {
    const [formData, setFormData] = useState({
        nombre: '',
        email: '',
        telefono: '',
        mensaje: ''
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevState => ({
            ...prevState,
            [name]: value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        // Validar que los campos requeridos estén completos
        if (!formData.nombre || !formData.email || !formData.mensaje) {
            alert('Por favor completa todos los campos requeridos (Nombre, Email y Mensaje)');
            return;
        }

        // Formatear el mensaje para WhatsApp
        const mensajeFormateado = `*NUEVO MENSAJE DESDE LA WEB*

*Nombre:* ${formData.nombre}
*Email:* ${formData.email}
${formData.telefono ? `*Teléfono:* ${formData.telefono}` : ''}

*Mensaje:*
${formData.mensaje}

---
Enviado desde la página web de Merlo Mayorista`;

        // Codificar el mensaje para la URL
        const mensajeCodificado = encodeURIComponent(mensajeFormateado);
        const telefono = '5492656409194';
        
        // Abrir WhatsApp con el mensaje formateado
        window.open(`https://wa.me/${telefono}?text=${mensajeCodificado}`, '_blank');
        
        // Limpiar el formulario después de enviar
        setFormData({
            nombre: '',
            email: '',
            telefono: '',
            mensaje: ''
        });
    };

    const handleWhatsApp = () => {
        const mensaje = encodeURIComponent('Hola! Me gustaría obtener más información sobre sus productos y servicios.');
        const telefono = '5492656409194';
        window.open(`https://wa.me/${telefono}?text=${mensaje}`, '_blank');
    };

    const handleGoogleMaps = () => {
        window.open('https://maps.app.goo.gl/yH3tWuEitaQSGA9A6', '_blank');
    };

    return (
        <section className="contacto-section" id="contacto">
            <div className="contacto-container">
                <div className="contacto-header">
                    <h2>CONTACTO</h2>
                    <p>Estamos aquí para ayudarte con todo lo que necesites</p>
                </div>

                <div className="contacto-main">
                    <div className="contacto-info-section">
                        <div className="contacto-card clickable" onClick={handleWhatsApp}>
                            <div className="card-header">
                                <FaPhone className="card-icon" />
                                <h3>Teléfono</h3>
                            </div>
                            <p className="card-content">02656 40-9194</p>
                            <div className="card-action">
                                <FaWhatsapp className="action-icon" />
                                <span>Contactar por WhatsApp</span>
                            </div>
                        </div>

                        <div className="contacto-card clickable" onClick={handleGoogleMaps}>
                            <div className="card-header">
                                <FaMapMarkerAlt className="card-icon" />
                                <h3>Dirección</h3>
                            </div>
                            <p className="card-content">Carlos Gardel 1556, D5881 Merlo, San Luis</p>
                            <div className="card-action">
                                <span>Ver en Google Maps</span>
                            </div>
                        </div>

                        <div className="contacto-card">
                            <div className="card-header">
                                <FaClock className="card-icon" />
                                <h3>Horarios de Atención</h3>
                            </div>
                            <div className="horarios-simple">
                                <div className="horario-principal">
                                    <span className="horario-dias">Lunes a Viernes</span>
                                </div>
                                <div className="horario-detalle">
                                    <div className="horario-turno">
                                        <span className="turno-label">Mañana:</span>
                                        <span className="turno-hora">8:30 a.m. – 1:00 p.m.</span>
                                    </div>
                                    <div className="horario-turno">
                                        <span className="turno-label">Tarde:</span>
                                        <span className="turno-hora">4:00 – 7:30 p.m.</span>
                                    </div>
                                </div>
                                <div className="horario-principal" style={{ marginTop: '1rem' }}>
                                    <span className="horario-dias">Sábado</span>
                                </div>
                                <div className="horario-detalle">
                                    <div className="horario-turno">
                                        <span className="turno-label">Mañana:</span>
                                        <span className="turno-hora">8:30 a.m. – 1:00 p.m.</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="contacto-form-section">
                        <div className="form-container">
                            <div className="form-header">
                                <FaEnvelope className="form-icon" />
                                <h3>Envíanos un mensaje</h3>
                                <p>Completa el formulario y se abrirá WhatsApp con tu mensaje</p>
                            </div>
                            
                            <form onSubmit={handleSubmit} className="contact-form">
                                <div className="form-row">
                                    <div className="form-group">
                                        <label htmlFor="nombre">Nombre completo *</label>
                                        <input
                                            type="text"
                                            id="nombre"
                                            name="nombre"
                                            value={formData.nombre}
                                            onChange={handleChange}
                                            required
                                            placeholder="Tu nombre completo"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="email">Email *</label>
                                        <input
                                            type="email"
                                            id="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            required
                                            placeholder="tu@email.com"
                                        />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label htmlFor="telefono">Teléfono</label>
                                    <input
                                        type="tel"
                                        id="telefono"
                                        name="telefono"
                                        value={formData.telefono}
                                        onChange={handleChange}
                                        placeholder="Tu número de teléfono (opcional)"
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="mensaje">Mensaje *</label>
                                    <textarea
                                        id="mensaje"
                                        name="mensaje"
                                        value={formData.mensaje}
                                        onChange={handleChange}
                                        required
                                        rows="4"
                                        placeholder="Cuéntanos en qué podemos ayudarte..."
                                    ></textarea>
                                </div>

                                <button type="submit" className="submit-button">
                                    <FaWhatsapp className="submit-icon" />
                                    Enviar por WhatsApp
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Contacto; 
import React from 'react';
import { FaInstagram, FaWhatsapp } from 'react-icons/fa';
import './Footer.css';
import UnikuoDeveloper from './UnikuoDeveloper';

const Footer = () => {
    return (
        <footer className="main-footer">
            <div className="footer-content">
                <div className="footer-section">
                    <h3>Acerca de MERLO</h3>
                    <p>Mayorista de confianza con años de experiencia en el mercado</p>
                    <p>Productos de calidad al mejor precio</p>
                </div>
                <div className="footer-section">
                    <h3>Contacto</h3>
                    <p>Email: info@merlomayorista.com</p>
                    <p>WhatsApp: +54 9 2656 40-9194</p>
                </div>
                <div className="footer-section">
                    <h3>Síguenos</h3>
                    <div className="social-links">
                        <a href="https://www.instagram.com/merlo_mayorista/" target="_blank" rel="noopener noreferrer" aria-label="Síguenos en Instagram">
                            <FaInstagram />
                            Instagram
                        </a>
                        <a href="https://wa.me/5492656409194" target="_blank" rel="noopener noreferrer" aria-label="Contáctanos por WhatsApp">
                            <FaWhatsapp />
                            WhatsApp
                        </a>
                    </div>
                </div>
            </div>

            <UnikuoDeveloper />
        </footer>
    );
};

export default Footer; 
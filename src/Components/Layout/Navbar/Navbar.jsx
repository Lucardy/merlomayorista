import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FaBars, FaTimes } from 'react-icons/fa';
import CarritoWidget from '../../Carrito/CarritoWidget/CarritoWidget';
import LoginButton from '../../Auth/LoginButton/LoginButton';
import UserMenu from '../../Auth/userMenu/UserMenu';
import { useAuth } from '../../../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const { isAuthenticated } = useAuth();

    useEffect(() => {
        if (isMenuOpen) {
            document.body.classList.add('menu-open');
        } else {
            document.body.classList.remove('menu-open');
        }
    }, [isMenuOpen]);

    const scrollToSection = (sectionId) => {
        setIsMenuOpen(false);
        
        // Si estamos en la página principal, hacer scroll a la sección
        if (location.pathname === '/') {
            const element = document.getElementById(sectionId);
            if (element) {
                element.scrollIntoView({ 
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        } else {
            // Si estamos en otra página, navegar a la página principal y luego hacer scroll
            navigate('/');
            setTimeout(() => {
                const element = document.getElementById(sectionId);
                if (element) {
                    element.scrollIntoView({ 
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }, 100);
        }
    };

    const toggleMenu = () => {
        setIsMenuOpen(!isMenuOpen);
    };

    return (
        <>
            <nav className="navbar" role="navigation" aria-label="Navegación principal">
                <div className="navbar-container">
                    <Link to="/" className="navbar-logo">
                        <img src="/logo-merlo.png" alt="MERLO Mayorista" className="navbar-logo-img" />
                    </Link>

                    <button 
                        className="menu-icon" 
                        onClick={toggleMenu}
                        aria-label={isMenuOpen ? "Cerrar menú" : "Abrir menú"}
                        aria-expanded={isMenuOpen}
                    >
                        {isMenuOpen ? <FaTimes /> : <FaBars />}
                    </button>

                    <ul className={isMenuOpen ? 'nav-menu active' : 'nav-menu'}>
                        <li className="nav-item">
                            <button 
                                className="nav-link" 
                                onClick={() => scrollToSection('inicio')}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', font: 'inherit' }}
                            >
                                Inicio
                            </button>
                        </li>
                        <li className="nav-item">
                            <button 
                                className="nav-link" 
                                onClick={() => {
                                    setIsMenuOpen(false);
                                    navigate('/productos');
                                }}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', font: 'inherit' }}
                            >
                                Catálogo
                            </button>
                        </li>
                        <li className="nav-item">
                            <button 
                                className="nav-link" 
                                onClick={() => scrollToSection('repartos')}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', font: 'inherit' }}
                            >
                                Repartos
                            </button>
                        </li>


                        <li className="nav-item">
                            <button 
                                className="nav-link" 
                                onClick={() => scrollToSection('testimonios')}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', font: 'inherit' }}
                            >
                                Testimonios
                            </button>
                        </li>
                        <li className="nav-item">
                            <button 
                                className="nav-link" 
                                onClick={() => scrollToSection('contacto')}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', font: 'inherit' }}
                            >
                                Contacto
                            </button>
                        </li>
                        <li className="nav-item">
                            <button 
                                className="nav-link" 
                                onClick={() => scrollToSection('ubicacion')}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', font: 'inherit' }}
                            >
                                Ubicación
                            </button>
                        </li>
                    </ul>

                    <div className="nav-icons">
                        <CarritoWidget />
                        {isAuthenticated ? <UserMenu /> : <LoginButton />}
                    </div>
                </div>
            </nav>
        </>
    );
};

export default Navbar; 
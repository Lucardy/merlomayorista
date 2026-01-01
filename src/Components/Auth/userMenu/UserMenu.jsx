import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaUser } from 'react-icons/fa';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import './UserMenu.css';

const UserMenu = () => {
    const [showUserDropdown, setShowUserDropdown] = useState(false);
    const userDropdownRef = useRef(null);
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const { showSuccess } = useToast();

    useEffect(() => {
        function handleClickOutside(event) {
            if (userDropdownRef.current && !userDropdownRef.current.contains(event.target)) {
                setShowUserDropdown(false);
            }
        }
        if (showUserDropdown) {
            document.addEventListener('mousedown', handleClickOutside);
        } else {
            document.removeEventListener('mousedown', handleClickOutside);
        }
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showUserDropdown]);

    const handleLogout = () => {
        logout();
        setShowUserDropdown(false);
        showSuccess('Sesión cerrada exitosamente');
        navigate('/');
    };

    return (
        <div className={`user-menu${showUserDropdown ? ' active' : ''}`} ref={userDropdownRef}>
            <button 
                className="user-menu-button"
                aria-label="Menú de usuario"
                aria-expanded={showUserDropdown}
                onClick={() => setShowUserDropdown((v) => !v)}
            >
                <FaUser className="user-menu-icon" />
            </button>
            {showUserDropdown && (
                <div className="user-dropdown">
                    <div className="user-info">
                        <span className="user-name">{user?.nombre || user?.email || 'Usuario'}</span>
                    </div>
                    <button 
                        className="user-dropdown-button logout-button"
                        onClick={handleLogout}
                        aria-label="Cerrar sesión"
                    >
                        Cerrar Sesión
                    </button>
                </div>
            )}
        </div>
    );
};

export default UserMenu; 
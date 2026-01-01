import React, { useState } from 'react';
import { FaUser } from 'react-icons/fa';
import Modal from '../../UI/Modal/Modal';
import LoginForm from '../LoginForm/LoginForm';
import './LoginButton.css';

const LoginButton = ({ iconClassName = '', buttonClassName = '', ...props }) => {
    const [showLoginModal, setShowLoginModal] = useState(false);

    const handleLoginSuccess = () => {
        setShowLoginModal(false);
    };

    return (
        <>
            <div className="login-button-container">
                <button 
                    className={`login-button ${buttonClassName}`}
                    onClick={() => setShowLoginModal(true)}
                    aria-label="Iniciar sesión"
                    {...props}
                >
                    <FaUser className={`login-button-icon ${iconClassName}`} />
                </button>
            </div>
            <Modal 
                isOpen={showLoginModal} 
                onClose={() => setShowLoginModal(false)}
            >
                <LoginForm 
                    onSuccess={handleLoginSuccess}
                    isModal={true}
                />
            </Modal>
        </>
    );
};

export default LoginButton; 
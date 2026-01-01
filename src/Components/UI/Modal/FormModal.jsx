import React from 'react';
import Modal from './Modal';
import './FormModal.css';

const FormModal = ({ 
    isOpen, 
    onClose, 
    title, 
    children, 
    formType = 'md',
    showCloseButton = true,
    className = ''
}) => {
    return (
        <Modal 
            isOpen={isOpen} 
            onClose={onClose} 
            formType={formType}
            className={className}
        >
            <div className="form-modal-container">
                {title && (
                    <div className="form-modal-header">
                        <h2 className="form-modal-title">{title}</h2>
                    </div>
                )}
                
                <div className="form-modal-content">
                    {children}
                </div>
            </div>
        </Modal>
    );
};

export default FormModal; 
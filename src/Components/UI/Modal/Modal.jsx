import React, { useEffect, useRef } from 'react';
import './Modal.css';

const Modal = ({ isOpen, onClose, children, size = 'auto', className = '', formType = null }) => {
    // Importante: los hooks deben ejecutarse en cada render
    const dialogRef = useRef(null);

    // Focus trap básico y cerrar con Escape (solo cuando el modal esté abierto)
    useEffect(() => {
        if (!isOpen) return;
        const node = dialogRef.current;
        if (!node) return;
        const focusable = node.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        first?.focus();
        const handleKey = (e) => {
            if (e.key === 'Escape') onClose?.();
            if (e.key === 'Tab' && focusable.length > 0) {
                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
            }
        };
        document.addEventListener('keydown', handleKey);
        return () => document.removeEventListener('keydown', handleKey);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    let sizeClass = size !== 'auto' ? `modal-${size}` : '';
    
    // Si se especifica formType, usar las clases de formulario correspondientes
    if (formType) {
        sizeClass = `modal-form modal-form-${formType}`;
    }
    
    const modalClass = `modal-ui-content ${sizeClass} ${className}`.trim();
    
    return (
        <div className="modal-ui-overlay" onClick={onClose} role="dialog" aria-modal="true">
            <div ref={dialogRef} className={modalClass} onClick={e => e.stopPropagation()}>
                <button 
                    className="modal-ui-close" 
                    onClick={onClose} 
                    aria-label="Cerrar modal"
                >
                    &times;
                </button>
                {children}
            </div>
        </div>
    );
};

export default Modal; 
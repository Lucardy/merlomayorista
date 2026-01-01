import React from 'react';
import './Button.css';

const Button = ({ children, onClick, color = 'primary', size = 'md', loading = false, icon, ...props }) => {
    return (
        <button
            className={`ui-btn ui-btn-${color} ui-btn-${size}`}
            onClick={onClick}
            disabled={loading || props.disabled}
            {...props}
        >
            {loading ? <span className="ui-btn-spinner"></span> : icon}
            {children && <span className="ui-btn-text">{children}</span>}
        </button>
    );
};

export default Button; 
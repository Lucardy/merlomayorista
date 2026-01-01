import React from 'react';
import './Input.css';

const Input = ({ label, error, valid, ...props }) => {
    return (
        <div className="ui-input-group">
            {label && <label className="ui-input-label form-label">{label}</label>}
            <input
                className={`ui-input ${error ? 'invalid' : valid ? 'valid' : ''}`}
                {...props}
            />
            {error && <span className="ui-input-error-msg error-text">{error}</span>}
        </div>
    );
};

export default Input; 
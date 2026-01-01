import React from 'react';
import './Select.css';

const Select = ({ label, error, options = [], placeholder, ...props }) => {
    return (
        <div className="ui-select-group">
            {label && <label className="ui-select-label form-label">{label}</label>}
            <select
                className={`ui-select ${error ? 'ui-select-error' : ''}`}
                {...props}
            >
                {placeholder && <option value="">{placeholder}</option>}
                {options.map((option) => (
                    <option key={option.value || option.id} value={option.value || option.id}>
                        {option.label || option.nombre}
                    </option>
                ))}
            </select>
            {error && <span className="ui-select-error-msg error-text">{error}</span>}
        </div>
    );
};

export default Select; 
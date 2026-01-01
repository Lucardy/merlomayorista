import React from 'react';
import './RadioGroup.css';

const RadioGroup = ({ label, name, value, onChange, options = [], error, inline = false, required = false }) => {
    return (
        <div className="ui-radio-group">
            {label && (
                <label className="ui-radio-label form-label">
                    {label}
                    {required && <span className="required">*</span>}
                </label>
            )}
            <div className={`ui-radio-options ${inline ? 'ui-radio-inline' : ''}`}>
                {options.map((option) => (
                    <label key={option.value} className="ui-radio-option">
                        <input
                            type="radio"
                            name={name}
                            value={option.value}
                            checked={value === option.value}
                            onChange={onChange}
                            className="ui-radio-input"
                        />
                        <span className="ui-radio-custom"></span>
                        <span className="ui-radio-text">{option.label}</span>
                    </label>
                ))}
            </div>
            {error && <span className="ui-radio-error-msg error-text">{error}</span>}
        </div>
    );
};

export default RadioGroup; 
import React from 'react';
import './Textarea.css';

const Textarea = ({ label, error, valid, ...props }) => {
    return (
        <div className="ui-textarea-group">
            {label && <label className="ui-textarea-label form-label">{label}</label>}
            <textarea
                className={`ui-textarea ${error ? 'invalid' : valid ? 'valid' : ''}`}
                {...props}
            />
            {error && <span className="ui-textarea-error-msg error-text">{error}</span>}
        </div>
    );
};

export default Textarea; 
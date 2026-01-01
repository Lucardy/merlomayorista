import React from 'react';
import './Checkbox.css';

const Checkbox = ({ label, checked, onChange, disabled, ...props }) => {
  return (
    <label className={`ui-checkbox ${disabled ? 'disabled' : ''}`}>
      <input type="checkbox" checked={checked} onChange={onChange} disabled={disabled} {...props} />
      <span className="box" />
      {label && <span className="label">{label}</span>}
    </label>
  );
};

export default Checkbox;



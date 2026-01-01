import React from 'react';
import './Toggle.css';

const Toggle = ({ checked, onChange, label, disabled }) => {
  return (
    <label className={`ui-toggle ${disabled ? 'disabled' : ''}`}>
      <input type="checkbox" checked={checked} onChange={onChange} disabled={disabled} />
      <span className="slider" />
      {label && <span className="label">{label}</span>}
    </label>
  );
};

export default Toggle;



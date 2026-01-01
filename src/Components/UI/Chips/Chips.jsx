import React from 'react';
import './Chips.css';

export const Chip = ({ label, onRemove }) => (
  <span className="chip">
    <span className="label">{label}</span>
    {onRemove && (
      <button className="remove" onClick={onRemove} aria-label={`Quitar ${label}`}>×</button>
    )}
  </span>
);

const Chips = ({ items = [], onRemove }) => {
  if (!items.length) return null;
  return (
    <div className="chips">
      {items.map((it) => (
        <Chip key={it.value} label={it.label} onRemove={onRemove ? () => onRemove(it.value) : undefined} />
      ))}
    </div>
  );
};

export default Chips;



import React from 'react';
import './Especificaciones.css';

const Especificaciones = ({ specs = {} }) => {
  const entries = Object.entries(specs).filter(([, v]) => v != null && v !== '');
  if (entries.length === 0) return null;
  return (
    <div className="pd-especificaciones">
      <h3>Especificaciones</h3>
      <dl className="pd-specs-grid">
        {entries.map(([k, v]) => (
          <div key={k} className="pd-spec-row">
            <dt>{k}</dt>
            <dd>{String(v)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
};

export default Especificaciones;



import React from 'react';
import './Loader.css';

const Loader = () => {
    return (
        <div className="loader-overlay">
            <div className="loader-content">
                <div className="loader-logo">
                    <img src="/logo-merlo.png" alt="Cargando" width={200} height="auto" style={{ objectFit: 'contain' }} />
                </div>
                <div className="loader-spinner"></div>
            </div>
        </div>
    );
};

export default Loader; 
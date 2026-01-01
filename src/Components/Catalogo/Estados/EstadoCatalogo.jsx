import React from 'react';
import { FaExclamationTriangle, FaSearch, FaSpinner } from 'react-icons/fa';
import './EstadoCatalogo.css';

const EstadoCatalogo = ({ tipo, mensaje }) => {
    const renderContenido = () => {
        switch (tipo) {
            case 'cargando':
                return (
                    <div className="estado-catalogo cargando">
                        <FaSpinner className="icono-spinner" />
                        <p>{mensaje || 'Cargando productos...'}</p>
                    </div>
                );
            case 'error':
                return (
                    <div className="estado-catalogo error">
                        <FaExclamationTriangle className="icono-error" />
                        <p>{mensaje || 'Ha ocurrido un error'}</p>
                    </div>
                );
            case 'vacio':
                return (
                    <div className="estado-catalogo vacio">
                        <FaSearch className="icono-vacio" />
                        <p>{mensaje || 'No se encontraron productos'}</p>
                    </div>
                );
            default:
                return null;
        }
    };

    return renderContenido();
};

export default EstadoCatalogo; 
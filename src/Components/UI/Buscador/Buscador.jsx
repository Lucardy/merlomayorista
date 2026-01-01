import React, { useState, useEffect } from 'react';
import { FaSearch, FaTimes } from 'react-icons/fa';
import Input from '../Input/Input';
import './Buscador.css';

const Buscador = ({ 
    onSearch, 
    placeholder = 'Buscar...', 
    delay = 300, 
    className = '',
    label = null,
    showIcon = true,
    clearable = true
}) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedTerm, setDebouncedTerm] = useState('');

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedTerm(searchTerm);
        }, delay);

        return () => clearTimeout(timer);
    }, [searchTerm, delay]);

    useEffect(() => {
        onSearch(debouncedTerm);
    }, [debouncedTerm, onSearch]);

    const handleChange = (e) => {
        setSearchTerm(e.target.value);
    };

    const handleClear = () => {
        setSearchTerm('');
        onSearch('');
    };

    return (
        <div className={`buscador ${className}`}>
            <div className="buscador-input-container">
                <Input
                    label={label}
                    type="text"
                    placeholder={placeholder}
                    value={searchTerm}
                    onChange={handleChange}
                    className="buscador-input-field"
                />
                
                {showIcon && (
                    <div className="buscador-icon">
                        <FaSearch />
                    </div>
                )}
                
                {clearable && searchTerm && (
                    <button
                        className="buscador-limpiar"
                        onClick={handleClear}
                        aria-label="Limpiar búsqueda"
                        type="button"
                    >
                        <FaTimes />
                    </button>
                )}
            </div>
        </div>
    );
};

export default Buscador; 
import React, { useState, useEffect } from 'react';
import { tallesService } from '../../services/api';

const TiposTalle = () => {
    const [tipos, setTipos] = useState([]);
    const [nuevoTipo, setNuevoTipo] = useState({ nombre: '', descripcion: '' });
    const [error, setError] = useState(null);

    useEffect(() => {
        cargarTipos();
    }, []);

    const cargarTipos = async () => {
        try {
            const response = await tallesService.listarTipos();
            setTipos(response.data.data);
        } catch (err) {
            setError('Error al cargar los tipos de talle');
            console.error(err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await tallesService.crearTipo(nuevoTipo);
            setNuevoTipo({ nombre: '', descripcion: '' });
            cargarTipos();
        } catch (err) {
            setError('Error al crear el tipo de talle');
            console.error(err);
        }
    };

    const handleEliminar = async (id) => {
        if (window.confirm('¿Estás seguro de eliminar este tipo de talle?')) {
            try {
                await tallesService.eliminarTipo(id);
                cargarTipos();
            } catch (err) {
                setError('Error al eliminar el tipo de talle');
                console.error(err);
            }
        }
    };

    return (
        <div>
            <h2>Tipos de Talle</h2>
            
            {error && <div style={{ color: 'red' }}>{error}</div>}

            <form onSubmit={handleSubmit}>
                <div>
                    <label>Nombre:</label>
                    <input
                        type="text"
                        value={nuevoTipo.nombre}
                        onChange={(e) => setNuevoTipo({ ...nuevoTipo, nombre: e.target.value })}
                        required
                    />
                </div>
                <div>
                    <label>Descripción:</label>
                    <input
                        type="text"
                        value={nuevoTipo.descripcion}
                        onChange={(e) => setNuevoTipo({ ...nuevoTipo, descripcion: e.target.value })}
                    />
                </div>
                <button type="submit">Agregar Tipo</button>
            </form>

            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Nombre</th>
                        <th>Descripción</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {tipos.map(tipo => (
                        <tr key={tipo.id}>
                            <td>{tipo.id}</td>
                            <td>{tipo.nombre}</td>
                            <td>{tipo.descripcion}</td>
                            <td>
                                <button onClick={() => handleEliminar(tipo.id)}>Eliminar</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default TiposTalle; 
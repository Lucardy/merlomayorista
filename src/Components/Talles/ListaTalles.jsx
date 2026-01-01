import React, { useState, useEffect } from 'react';
import { tallesService } from '../../services/api';

const ListaTalles = () => {
    const [talles, setTalles] = useState([]);
    const [tipos, setTipos] = useState([]);
    const [nuevoTalle, setNuevoTalle] = useState({ nombre: '', tipo_talle_id: '', orden: 0 });
    const [error, setError] = useState(null);

    useEffect(() => {
        cargarTipos();
        cargarTalles();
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

    const cargarTalles = async () => {
        try {
            const response = await tallesService.listarTalles();
            setTalles(response.data.data);
        } catch (err) {
            setError('Error al cargar los talles');
            console.error(err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await tallesService.crearTalle(nuevoTalle);
            setNuevoTalle({ nombre: '', tipo_talle_id: '', orden: 0 });
            cargarTalles();
        } catch (err) {
            setError('Error al crear el talle');
            console.error(err);
        }
    };

    const handleEliminar = async (id) => {
        if (window.confirm('¿Estás seguro de eliminar este talle?')) {
            try {
                await tallesService.eliminarTalle(id);
                cargarTalles();
            } catch (err) {
                setError('Error al eliminar el talle');
                console.error(err);
            }
        }
    };

    return (
        <div>
            <h2>Talles</h2>
            
            {error && <div style={{ color: 'red' }}>{error}</div>}

            <form onSubmit={handleSubmit}>
                <div>
                    <label>Tipo de Talle:</label>
                    <select
                        value={nuevoTalle.tipo_talle_id}
                        onChange={(e) => setNuevoTalle({ ...nuevoTalle, tipo_talle_id: e.target.value })}
                        required
                    >
                        <option value="">Seleccione un tipo</option>
                        {tipos.map(tipo => (
                            <option key={tipo.id} value={tipo.id}>
                                {tipo.nombre}
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <label>Nombre:</label>
                    <input
                        type="text"
                        value={nuevoTalle.nombre}
                        onChange={(e) => setNuevoTalle({ ...nuevoTalle, nombre: e.target.value })}
                        required
                    />
                </div>
                <div>
                    <label>Orden:</label>
                    <input
                        type="number"
                        value={nuevoTalle.orden}
                        onChange={(e) => setNuevoTalle({ ...nuevoTalle, orden: parseInt(e.target.value) })}
                        required
                    />
                </div>
                <button type="submit">Agregar Talle</button>
            </form>

            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Tipo</th>
                        <th>Nombre</th>
                        <th>Orden</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {talles.map(talle => (
                        <tr key={talle.id}>
                            <td>{talle.id}</td>
                            <td>{talle.tipo_talle}</td>
                            <td>{talle.nombre}</td>
                            <td>{talle.orden}</td>
                            <td>
                                <button onClick={() => handleEliminar(talle.id)}>Eliminar</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default ListaTalles; 
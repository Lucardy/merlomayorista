import React, { useState, useEffect } from 'react';
import { stockService } from '../../services/api';

const HistorialStock = ({ productoId = null, talleId = null }) => {
    const [historial, setHistorial] = useState([]);
    const [error, setError] = useState(null);

    useEffect(() => {
        cargarHistorial();
    }, [productoId, talleId]);

    const cargarHistorial = async () => {
        try {
            const response = await stockService.obtenerHistorial(productoId, talleId);
            setHistorial(response.data.data);
        } catch (err) {
            setError('Error al cargar el historial');
            console.error(err);
        }
    };

    return (
        <div>
            <h2>Historial de Movimientos</h2>
            
            {error && <div style={{ color: 'red' }}>{error}</div>}

            <table>
                <thead>
                    <tr>
                        <th>Fecha</th>
                        <th>Talle</th>
                        <th>Tipo</th>
                        <th>Cantidad</th>
                        <th>Observación</th>
                    </tr>
                </thead>
                <tbody>
                    {historial.map(movimiento => (
                        <tr key={movimiento.id}>
                            <td>{new Date(movimiento.fecha).toLocaleString()}</td>
                            <td>{movimiento.talle}</td>
                            <td>{movimiento.tipo}</td>
                            <td>{movimiento.cantidad}</td>
                            <td>{movimiento.observacion}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default HistorialStock; 
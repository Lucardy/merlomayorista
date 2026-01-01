import React, { useState, useEffect } from 'react';
import { stockService, tallesService } from '../../services/api';

const StockProducto = ({ productoId }) => {
    const [stock, setStock] = useState([]);
    const [talles, setTalles] = useState([]);
    const [error, setError] = useState(null);
    const [nuevoMovimiento, setNuevoMovimiento] = useState({
        cantidad: 0,
        tipo: 'entrada',
        observacion: ''
    });

    useEffect(() => {
        if (productoId) {
            cargarStock();
            cargarTalles();
        }
    }, [productoId]);

    const cargarStock = async () => {
        try {
            const response = await stockService.obtenerStockProducto(productoId);
            setStock(response.data.data);
        } catch (err) {
            setError('Error al cargar el stock');
            console.error(err);
        }
    };

    const cargarTalles = async () => {
        try {
            const response = await tallesService.obtenerTallesProducto(productoId);
            setTalles(response.data.data);
        } catch (err) {
            setError('Error al cargar los talles');
            console.error(err);
        }
    };

    const handleMovimiento = async (talleId) => {
        try {
            await stockService.registrarMovimiento({
                producto_id: productoId,
                talle_id: talleId,
                cantidad: nuevoMovimiento.cantidad,
                tipo: nuevoMovimiento.tipo,
                observacion: nuevoMovimiento.observacion
            });
            setNuevoMovimiento({ cantidad: 0, tipo: 'entrada', observacion: '' });
            cargarStock();
        } catch (err) {
            setError('Error al registrar el movimiento');
            console.error(err);
        }
    };

    return (
        <div>
            <h2>Stock del Producto</h2>
            
            {error && <div style={{ color: 'red' }}>{error}</div>}

            <div>
                <h3>Nuevo Movimiento</h3>
                <div>
                    <label>Cantidad:</label>
                    <input
                        type="number"
                        value={nuevoMovimiento.cantidad}
                        onChange={(e) => setNuevoMovimiento({ ...nuevoMovimiento, cantidad: parseInt(e.target.value) })}
                        required
                    />
                </div>
                <div>
                    <label>Tipo:</label>
                    <select
                        value={nuevoMovimiento.tipo}
                        onChange={(e) => setNuevoMovimiento({ ...nuevoMovimiento, tipo: e.target.value })}
                    >
                        <option value="entrada">Entrada</option>
                        <option value="salida">Salida</option>
                    </select>
                </div>
                <div>
                    <label>Observación:</label>
                    <input
                        type="text"
                        value={nuevoMovimiento.observacion}
                        onChange={(e) => setNuevoMovimiento({ ...nuevoMovimiento, observacion: e.target.value })}
                    />
                </div>
            </div>

            <table>
                <thead>
                    <tr>
                        <th>Talle</th>
                        <th>Stock Actual</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {talles.map(talle => {
                        const stockTalle = stock.find(s => s.talle_id === talle.talle_id);
                        return (
                            <tr key={talle.talle_id}>
                                <td>{talle.talle}</td>
                                <td>{stockTalle ? stockTalle.cantidad : 0}</td>
                                <td>
                                    <button onClick={() => handleMovimiento(talle.talle_id)}>
                                        Registrar Movimiento
                                    </button>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
};

export default StockProducto; 
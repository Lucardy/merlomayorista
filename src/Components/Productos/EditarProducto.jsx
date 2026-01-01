import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useProductos } from '../../context/ProductosContext';
import { productosService } from '../../services/api';
import FormProducto from './FormProducto';

const EditarProducto = () => {
    const { id } = useParams();
    const { productos } = useProductos();
    const [producto, setProducto] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const prod = productos.find(p => String(p.id) === String(id));
        if (prod) {
            setProducto(prod);
            setLoading(false);
        } else {
            productosService.obtener(id)
                .then(response => {
                    if (response.data && response.data.status === 'success') {
                        setProducto(response.data.data);
                    }
                })
                .catch(error => {
                    console.error('Error al obtener el producto:', error);
                })
                .finally(() => setLoading(false));
        }
    }, [id, productos]);

    if (loading) return <div>Cargando producto...</div>;
    if (!producto) return <div>No se encontró el producto.</div>;

    return <FormProducto producto={producto} />;
};

export default EditarProducto; 
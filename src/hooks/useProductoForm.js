import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProductos } from '../context/ProductosContext';
import { useToast } from '../context/ToastContext';
import { productosService } from '../services/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
    PRODUCTO_NOMBRE,
    PRODUCTO_DESCRIPCION,
    PRODUCTO_PRECIO,
    PRODUCTO_PRECIO_OFERTA,
    PRODUCTO_PRECIO_TRANSFERENCIA,
    PRODUCTO_CATEGORIA_ID,
    PRODUCTO_ESTADO,
    PRODUCTO_DESTACADO,
    PRODUCTO_ADICIONAL,
    ESTADO_ACTIVO,
    SUCCESS_CREAR_PRODUCTO,
    SUCCESS_ACTUALIZAR_PRODUCTO,
    ERROR_CREAR_PRODUCTO,
    ERROR_ACTUALIZAR_PRODUCTO
} from '../constants/productos';

export const useProductoForm = (producto = null, onClose = null) => {
    const navigate = useNavigate();
    const { agregarProducto, actualizarProducto } = useProductos();
    const { showSuccess, showError } = useToast();
    
    const [formData, setFormData] = useState({
        [PRODUCTO_NOMBRE]: '',
        [PRODUCTO_DESCRIPCION]: '',
        [PRODUCTO_PRECIO]: '',
        [PRODUCTO_PRECIO_OFERTA]: '',
        [PRODUCTO_PRECIO_TRANSFERENCIA]: '',
        [PRODUCTO_CATEGORIA_ID]: '',
        [PRODUCTO_ESTADO]: ESTADO_ACTIVO,
        [PRODUCTO_DESTACADO]: false,
        [PRODUCTO_ADICIONAL]: ''
    });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const queryClient = useQueryClient();
    const crearMutation = useMutation({
        mutationFn: (datos) => productosService.crear(datos),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['productos'] })
    });
    const actualizarMutation = useMutation({
        mutationFn: ({ id, datos }) => productosService.actualizar(id, datos),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['productos'] })
    });

    // Inicializar formulario con datos del producto si es edición
    useEffect(() => {
        if (producto) {
            setFormData({
                [PRODUCTO_NOMBRE]: producto[PRODUCTO_NOMBRE] || '',
                [PRODUCTO_DESCRIPCION]: producto[PRODUCTO_DESCRIPCION] || '',
                [PRODUCTO_PRECIO]: producto[PRODUCTO_PRECIO] || '',
                [PRODUCTO_PRECIO_OFERTA]: producto[PRODUCTO_PRECIO_OFERTA] || '',
                [PRODUCTO_PRECIO_TRANSFERENCIA]: producto[PRODUCTO_PRECIO_TRANSFERENCIA] || '',
                [PRODUCTO_CATEGORIA_ID]: producto[PRODUCTO_CATEGORIA_ID] || '',
                [PRODUCTO_ESTADO]: producto[PRODUCTO_ESTADO] || ESTADO_ACTIVO,
                [PRODUCTO_DESTACADO]: producto[PRODUCTO_DESTACADO] || false,
                [PRODUCTO_ADICIONAL]: producto[PRODUCTO_ADICIONAL] || ''
            });
        }
    }, [producto]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        
        // Manejar checkboxes
        const finalValue = type === 'checkbox' ? checked : value;
        
        setFormData(prev => ({
            ...prev,
            [name]: finalValue
        }));
        
        // Limpiar error del campo cuando el usuario empieza a escribir
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const validateForm = () => {
        const newErrors = {};
        
        if (!formData[PRODUCTO_NOMBRE]?.trim()) {
            newErrors[PRODUCTO_NOMBRE] = 'El nombre del producto es requerido';
        }
        
        if (!formData[PRODUCTO_PRECIO]) {
            newErrors[PRODUCTO_PRECIO] = 'El precio es requerido';
        } else if (isNaN(formData[PRODUCTO_PRECIO]) || parseFloat(formData[PRODUCTO_PRECIO]) < 0) {
            newErrors[PRODUCTO_PRECIO] = 'El precio debe ser un número válido mayor o igual a 0';
        }
        
        if (!formData[PRODUCTO_CATEGORIA_ID]) {
            newErrors[PRODUCTO_CATEGORIA_ID] = 'Debe seleccionar una categoría';
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const resetForm = () => {
        setFormData({
            [PRODUCTO_NOMBRE]: '',
            [PRODUCTO_DESCRIPCION]: '',
            [PRODUCTO_PRECIO]: '',
            [PRODUCTO_PRECIO_OFERTA]: '',
            [PRODUCTO_PRECIO_TRANSFERENCIA]: '',
            [PRODUCTO_CATEGORIA_ID]: '',
            [PRODUCTO_ESTADO]: ESTADO_ACTIVO,
            [PRODUCTO_DESTACADO]: false
        });
        setErrors({});
    };

    const handleSubmit = async (e, imagenes = []) => {
        e.preventDefault();
        
        if (!validateForm()) {
            return;
        }
        
        setLoading(true);

        try {
            let productoData = { ...formData };
            
            // Procesar imágenes
            if (!producto) {
                // Producto nuevo: incluir todas las imágenes
                if (imagenes.length > 0) {
                    const imagenesParaEnviar = imagenes.map((imagen, index) => ({
                        ruta: imagen.ruta,
                        nombre_archivo: imagen.nombre_archivo,
                        orden: index
                    }));
                    productoData.imagenes = imagenesParaEnviar;
                }
            } else {
                // Producto existente: solo incluir imágenes si se han modificado
                const imagenesOriginales = producto.imagenes || [];
                const imagenesModificadas = imagenes.some((img, index) => {
                    const original = imagenesOriginales[index];
                    return !original || img.ruta !== original.ruta;
                });
                
                if (imagenesModificadas || imagenes.length !== imagenesOriginales.length) {
                    const imagenesParaEnviar = imagenes.map((imagen, index) => ({
                        ruta: imagen.ruta,
                        nombre_archivo: imagen.nombre_archivo,
                        orden: index
                    }));
                    productoData.imagenes = imagenesParaEnviar;
                }
            }

            if (producto) {
                // Actualizar producto existente
                const response = await actualizarMutation.mutateAsync({ id: producto.id, datos: productoData });
                
                if (response.data.success) {
                    actualizarProducto({
                        ...producto,
                        ...productoData,
                        id: producto.id
                    });
                    showSuccess(SUCCESS_ACTUALIZAR_PRODUCTO);
                    
                    if (onClose) {
                        onClose();
                    } else {
                        navigate('/productos');
                    }
                } else {
                    showError(ERROR_ACTUALIZAR_PRODUCTO);
                }
            } else {
                // Crear nuevo producto
                console.log('Enviando datos para crear producto:', productoData);
                const response = await crearMutation.mutateAsync(productoData);
                console.log('Respuesta del servidor:', response.data);
                
                if (response.data.success) {
                    console.log('Producto creado exitosamente:', response.data.data);
                    agregarProducto(response.data.data);
                    showSuccess(SUCCESS_CREAR_PRODUCTO);
                    
                    if (onClose) {
                        onClose();
                    } else {
                        navigate('/productos');
                    }
                } else {
                    console.error('Error en la respuesta del servidor:', response.data);
                    showError(ERROR_CREAR_PRODUCTO);
                }
            }

        } catch (error) {
            const errorMessage = producto ? ERROR_ACTUALIZAR_PRODUCTO : ERROR_CREAR_PRODUCTO;
            console.error('Error completo:', error);
            console.error('Error response:', error.response?.data);
            showError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return {
        formData,
        errors,
        loading,
        handleChange,
        handleSubmit,
        resetForm,
        validateForm
    };
}; 
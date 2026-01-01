import React, { useState, useEffect } from 'react';
import { useCategorias } from '../../context/CategoriasContext';
import { useToast } from '../../context/ToastContext';
import { categoriasService } from '../../services/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import Input from '../UI/Input/Input';
import Textarea from '../UI/Textarea/Textarea';
import Select from '../UI/Select/Select';
import Toggle from '../UI/Toggle/Toggle';
import './FormCategoria.css';

const FormCategoria = ({ categoria, onSubmit, onCancel }) => {
    const { categorias, agregarCategoria, actualizarCategoria } = useCategorias();
    const { showSuccess, showError } = useToast();
    const [formData, setFormData] = useState({
        nombre: '',
        descripcion: '',
        parent_id: ''
    });
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubcategoria, setIsSubcategoria] = useState(false);
    const queryClient = useQueryClient();
    const crearMutation = useMutation({
        mutationFn: (datos) => categoriasService.crear(datos),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['categorias'] })
    });
    const actualizarMutation = useMutation({
        mutationFn: ({ id, datos }) => categoriasService.actualizar(id, datos),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['categorias'] })
    });

    useEffect(() => {
        if (categoria) {
            setFormData({
                nombre: categoria.nombre || '',
                descripcion: categoria.descripcion || '',
                parent_id: categoria.parent_id || ''
            });
            setIsSubcategoria(Boolean(categoria.parent_id));
        }
    }, [categoria]);

    // Mapeos y utilidades de jerarquía (límite 3 niveles)
    const parentMap = React.useMemo(() => {
        const map = new Map();
        categorias.forEach(c => map.set(c.id, c.parent_id ?? null));
        return map;
    }, [categorias]);

    const childrenMap = React.useMemo(() => {
        const map = new Map();
        categorias.forEach(c => {
            const pid = c.parent_id ?? null;
            if (!map.has(pid)) map.set(pid, []);
            map.get(pid).push(c);
        });
        return map;
    }, [categorias]);

    const getDepth = (id) => {
        if (id == null) return 0; // null significa sin padre
        let depth = 0;
        let current = id;
        const guard = new Set();
        while (current != null) {
            if (guard.has(current)) break; // protección contra ciclos anómalos
            guard.add(current);
            depth += 1;
            current = parentMap.get(current) ?? null;
        }
        return depth; // raíz: 1, hijo: 2, nieto: 3
    };

    const getDescendantsSet = (rootId) => {
        const result = new Set();
        const stack = [rootId];
        while (stack.length) {
            const id = stack.pop();
            const children = childrenMap.get(id) || [];
            for (const ch of children) {
                if (!result.has(ch.id)) {
                    result.add(ch.id);
                    stack.push(ch.id);
                }
            }
        }
        return result;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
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
        
        if (!formData.nombre?.trim()) {
            newErrors.nombre = 'El nombre de la categoría es requerido';
        } else if (formData.nombre.trim().length < 2) {
            newErrors.nombre = 'El nombre debe tener al menos 2 caracteres';
        }
        
        if (formData.descripcion && formData.descripcion.trim().length > 500) {
            newErrors.descripcion = 'La descripción no puede exceder los 500 caracteres';
        }
        
        // Validaciones jerárquicas: máximo 3 niveles y evitar ciclos
        if (formData.parent_id) {
            const parentIdNum = Number(formData.parent_id);
            if (categoria && Number(categoria.id) === parentIdNum) {
                newErrors.parent_id = 'Una categoría no puede ser padre de sí misma';
            } else {
                // Evitar ciclos: no permitir elegir un descendiente como padre
                if (categoria) {
                    const descendants = getDescendantsSet(categoria.id);
                    if (descendants.has(parentIdNum)) {
                        newErrors.parent_id = 'No se puede asignar un descendiente como padre (evita ciclos)';
                    }
                }
                // Profundidad máxima 3: el padre debe tener profundidad <= 2
                const parentDepth = getDepth(parentIdNum);
                if (parentDepth >= 3) {
                    newErrors.parent_id = 'El máximo permitido es 3 niveles';
                }
            }
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) {
            return;
        }
        
        setIsSubmitting(true);
        try {
            if (categoria) {
                // Actualizar categoría existente
                const response = await actualizarMutation.mutateAsync({ id: categoria.id, datos: formData });
                if (response.data.success) {
                    // Actualizar el contexto inmediatamente
                    actualizarCategoria({
                        ...categoria,
                        ...formData,
                        id: categoria.id
                    });
                    showSuccess(`Categoría "${formData.nombre}" actualizada exitosamente`);
                }
            } else {
                // Crear nueva categoría
                const response = await crearMutation.mutateAsync(formData);
                if (response.data.success) {
                    // Agregar la nueva categoría al contexto inmediatamente
                    agregarCategoria(response.data.data);
                    showSuccess(`Categoría "${formData.nombre}" creada exitosamente`);
                }
            }
            
            // Llamar a onSubmit solo si se está editando una categoría existente
            if (onSubmit && categoria) {
                await onSubmit(formData);
            }
            
            // El formulario se cerrará automáticamente después de un breve delay
            setTimeout(() => {
                onCancel();
            }, 1000);
        } catch (error) {
            console.error('Error al enviar el formulario:', error);
            const errorMessage = categoria ? 'Error al actualizar la categoría' : 'Error al crear la categoría';
            showError(errorMessage);
            setErrors({ general: 'Error al procesar la categoría. Inténtalo de nuevo.' });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="form-categoria-container">
            {errors.general && (
                <div className="error-message" aria-live="polite">
                    {errors.general}
                </div>
            )}
            
            <form onSubmit={handleSubmit} className="form-categoria">
                <Input
                    label="Nombre de la Categoría"
                    type="text"
                    name="nombre"
                    value={formData.nombre}
                    onChange={handleChange}
                    error={errors.nombre}
                    required
                    disabled={isSubmitting}
                    placeholder="Ej: Ropa de Verano"
                />

                <Textarea
                    label="Descripción (opcional)"
                    name="descripcion"
                    value={formData.descripcion}
                    onChange={handleChange}
                    error={errors.descripcion}
                    disabled={isSubmitting}
                    placeholder="Describe brevemente esta categoría..."
                    rows={3}
                />

                <div className="form-section">
                    <div className="form-row">
                        <Toggle
                            checked={isSubcategoria}
                            onChange={(e) => {
                                const checked = e.target.checked;
                                setIsSubcategoria(checked);
                                setFormData(prev => ({ ...prev, parent_id: checked ? prev.parent_id : '' }));
                                if (!checked) setErrors(prev => ({ ...prev, parent_id: '' }));
                            }}
                            label="Es subcategoría"
                            disabled={isSubmitting}
                        />
                    </div>
                    <p className="hint-text">
                        {isSubcategoria
                            ? 'Seleccioná una categoría padre (límite de 3 niveles en total).'
                            : 'Creará una categoría de primer nivel.'}
                    </p>

                    {isSubcategoria && (
                        <Select
                            label="Categoría padre"
                            name="parent_id"
                            value={formData.parent_id}
                            onChange={handleChange}
                            options={(categorias || [])
                                .filter(c => {
                                    if (categoria && c.id === categoria.id) return false;
                                    if (categoria) {
                                        const desc = getDescendantsSet(categoria.id);
                                        if (desc.has(c.id)) return false;
                                    }
                                    // Solo permitir padres con profundidad <= 2 (para no sobrepasar 3 niveles)
                                    return getDepth(c.id) <= 2;
                                })
                                .map(c => {
                                    const depth = getDepth(c.id);
                                    const indent = depth > 1 ? '— '.repeat(depth - 1) : '';
                                    return { value: c.id, label: `${indent}${c.nombre}` };
                                })
                                .sort((a, b) => a.label.localeCompare(b.label))}
                            placeholder="Elegí una categoría padre"
                            disabled={isSubmitting}
                            error={errors.parent_id}
                            required
                        />
                    )}
                </div>

                <div className="summary-box">
                    {isSubcategoria ? (
                        <span>
                            Se creará como <strong>Subcategoría</strong>
                            {formData.parent_id && (
                                <> de <strong>{(categorias.find(c => String(c.id) === String(formData.parent_id))||{}).nombre}</strong></>
                            )}
                        </span>
                    ) : (
                        <span>Se creará como <strong>Categoría</strong> de primer nivel</span>
                    )}
                </div>

                <div className="form-actions">
                    <button 
                        type="submit" 
                        className="btn-primary"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? 'Procesando Categoría...' : (categoria ? 'Actualizar Categoría' : 'Crear Categoría')}
                    </button>
                    <button 
                        type="button" 
                        onClick={onCancel} 
                        className="btn-secondary"
                        disabled={isSubmitting}
                    >
                        Cancelar
                    </button>
                </div>
            </form>
        </div>
    );
};

export default FormCategoria; 
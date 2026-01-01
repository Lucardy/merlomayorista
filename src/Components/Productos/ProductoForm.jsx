import React, { useEffect, useMemo, useState } from 'react';
import { useCategorias } from '../../context/CategoriasContext';
import Input from '../UI/Input/Input';
import Textarea from '../UI/Textarea/Textarea';
import Select from '../UI/Select/Select';
import RadioGroup from '../UI/RadioGroup/RadioGroup';
import ImageUploader from './ImageUploader';
import './ProductoForm.css';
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
    ESTADO_INACTIVO
} from '../../constants/productos';

const ProductoForm = ({ 
    formData, 
    errors, 
    loading, 
    uploadingImages,
    imagenes,
    previewUrls,
    onFormChange, 
    onImageUpload, 
    onRemoveImage,
    onSubmit 
}) => {
    const { categorias } = useCategorias();
    const [parentCategoriaId, setParentCategoriaId] = useState('');
    const [subCategoriaId, setSubCategoriaId] = useState('');
    const [subSubCategoriaId, setSubSubCategoriaId] = useState('');
    
    const categoriasPadre = useMemo(() => (categorias || []).filter(c => !c.parent_id), [categorias]);
    const subcategoriasDe = useMemo(() => {
        const map = new Map();
        (categorias || []).forEach(c => {
            const pid = c.parent_id ?? null;
            if (pid === null) return;
            if (!map.has(pid)) map.set(pid, []);
            map.get(pid).push(c);
        });
        return map;
    }, [categorias]);

    const idToCategoria = useMemo(() => {
        const map = new Map();
        (categorias || []).forEach(c => map.set(Number(c.id), c));
        return map;
    }, [categorias]);

    // Inicializa selects según la categoría ya cargada en formData
    useEffect(() => {
        const currentCatId = formData[PRODUCTO_CATEGORIA_ID];
        if (!currentCatId) {
            setParentCategoriaId('');
            setSubCategoriaId('');
            setSubSubCategoriaId('');
            return;
        }
        const actual = (categorias || []).find(c => String(c.id) === String(currentCatId));
        if (actual) {
            const parent = actual.parent_id ? idToCategoria.get(Number(actual.parent_id)) : null;
            const grandParent = parent?.parent_id ? idToCategoria.get(Number(parent.parent_id)) : null;
            if (!parent) {
                // Nivel 1
                setParentCategoriaId(String(actual.id));
                setSubCategoriaId('');
                setSubSubCategoriaId('');
            } else if (!grandParent) {
                // Nivel 2
                setParentCategoriaId(String(parent.id));
                setSubCategoriaId(String(actual.id));
                setSubSubCategoriaId('');
            } else {
                // Nivel 3
                setParentCategoriaId(String(grandParent.id));
                setSubCategoriaId(String(parent.id));
                setSubSubCategoriaId(String(actual.id));
            }
        }
    }, [categorias, idToCategoria, formData[PRODUCTO_CATEGORIA_ID]]);

    const handleParentCategoriaChange = (e) => {
        const value = e.target.value;
        setParentCategoriaId(value);
        setSubCategoriaId('');
        setSubSubCategoriaId('');
        // Si no se elige subcategoría, usar la categoría padre como categoría del producto
        onFormChange({ target: { name: PRODUCTO_CATEGORIA_ID, value } });
    };

    const handleSubCategoriaChange = (e) => {
        const value = e.target.value;
        setSubCategoriaId(value);
        setSubSubCategoriaId('');
        // Priorizar subcategoría; si se limpia, volver al padre
        const categoriaFinal = value || parentCategoriaId;
        onFormChange({ target: { name: PRODUCTO_CATEGORIA_ID, value: categoriaFinal } });
    };
    
    const handleSubSubCategoriaChange = (e) => {
        const value = e.target.value;
        setSubSubCategoriaId(value);
        // Priorizar sub-subcategoría; si se limpia, usar sub o padre
        const categoriaFinal = value || subCategoriaId || parentCategoriaId;
        onFormChange({ target: { name: PRODUCTO_CATEGORIA_ID, value: categoriaFinal } });
    };
    const categoriasPlanas = categorias;
    const categoriasRaiz = categoriasPlanas.filter(c => !c.parent_id);
    const isDisabled = loading || uploadingImages;

    return (
        <form onSubmit={onSubmit} className="form-producto">
            <div className="form-section">
                <Input
                    label="Nombre del Producto"
                    type="text"
                    name={PRODUCTO_NOMBRE}
                    value={formData[PRODUCTO_NOMBRE]}
                    onChange={onFormChange}
                    error={errors[PRODUCTO_NOMBRE]}
                    required
                    disabled={isDisabled}
                    placeholder="Ej: Camiseta de Algodón"
                />

                <Textarea
                    label="Descripción"
                    name={PRODUCTO_DESCRIPCION}
                    value={formData[PRODUCTO_DESCRIPCION]}
                    onChange={onFormChange}
                    error={errors[PRODUCTO_DESCRIPCION]}
                    disabled={isDisabled}
                    placeholder="Describe el producto..."
                    rows={4}
                />

                <Input
                    label="Texto Adicional (Opcional)"
                    type="text"
                    name={PRODUCTO_ADICIONAL}
                    value={formData[PRODUCTO_ADICIONAL]}
                    onChange={onFormChange}
                    error={errors[PRODUCTO_ADICIONAL]}
                    disabled={isDisabled}
                    placeholder="Ej: 10+1, Compra 10 y llevate 1 gratis"
                    maxLength={100}
                />

                <div className="form-row">
                    <Input
                        label="Precio"
                        type="number"
                        name={PRODUCTO_PRECIO}
                        value={formData[PRODUCTO_PRECIO]}
                        onChange={onFormChange}
                        error={errors[PRODUCTO_PRECIO]}
                        required
                        disabled={isDisabled}
                        placeholder="0.00"
                        step="0.01"
                        min="0"
                    />

                    <Select
                        label="Categoría"
                        name="categoria_padre"
                        value={parentCategoriaId}
                        onChange={handleParentCategoriaChange}
                        error={errors[PRODUCTO_CATEGORIA_ID]}
                        required
                        disabled={isDisabled}
                        options={categoriasPadre.map(c => ({ value: c.id, label: c.nombre }))}
                        placeholder="Seleccionar categoría"
                    />
                    <Select
                        label="Subcategoría (opcional)"
                        name="subcategoria"
                        value={subCategoriaId}
                        onChange={handleSubCategoriaChange}
                        disabled={isDisabled || !parentCategoriaId || !(subcategoriasDe.get(Number(parentCategoriaId)) || []).length}
                        options={(subcategoriasDe.get(Number(parentCategoriaId)) || []).map(sc => ({ value: sc.id, label: sc.nombre }))}
                        placeholder={parentCategoriaId ? 'Seleccionar subcategoría' : 'Primero elige una categoría'}
                    />
                    <Select
                        label="Sub-subcategoría (opcional)"
                        name="subsubcategoria"
                        value={subSubCategoriaId}
                        onChange={handleSubSubCategoriaChange}
                        disabled={isDisabled || !subCategoriaId || !(subcategoriasDe.get(Number(subCategoriaId)) || []).length}
                        options={(subcategoriasDe.get(Number(subCategoriaId)) || []).map(sc => ({ value: sc.id, label: sc.nombre }))}
                        placeholder={subCategoriaId ? 'Seleccionar sub-subcategoría' : 'Primero elige subcategoría'}
                    />
                </div>

                <div className="form-row">
                    <Input
                        label="Precio de Oferta (opcional)"
                        type="number"
                        name={PRODUCTO_PRECIO_OFERTA}
                        value={formData[PRODUCTO_PRECIO_OFERTA]}
                        onChange={onFormChange}
                        error={errors[PRODUCTO_PRECIO_OFERTA]}
                        disabled={isDisabled}
                        placeholder="0.00"
                        step="0.01"
                        min="0"
                    />

                    <Input
                        label="Precio por Transferencia (opcional)"
                        type="number"
                        name={PRODUCTO_PRECIO_TRANSFERENCIA}
                        value={formData[PRODUCTO_PRECIO_TRANSFERENCIA]}
                        onChange={onFormChange}
                        error={errors[PRODUCTO_PRECIO_TRANSFERENCIA]}
                        disabled={isDisabled}
                        placeholder="0.00"
                        step="0.01"
                        min="0"
                    />
                </div>

                <RadioGroup
                    label="Estado"
                    name={PRODUCTO_ESTADO}
                    value={formData[PRODUCTO_ESTADO]}
                    onChange={onFormChange}
                    options={[
                        { value: ESTADO_ACTIVO, label: 'Activo' },
                        { value: ESTADO_INACTIVO, label: 'Inactivo' }
                    ]}
                    disabled={isDisabled}
                />

                <div className="form-row">
                    <label className="checkbox-label">
                        <input
                            type="checkbox"
                            name={PRODUCTO_DESTACADO}
                            checked={formData[PRODUCTO_DESTACADO]}
                            onChange={onFormChange}
                            disabled={isDisabled}
                        />
                        Destacar Producto
                    </label>
                </div>
            </div>

            <ImageUploader
                imagenes={imagenes}
                previewUrls={previewUrls}
                uploadingImages={uploadingImages}
                onImageUpload={onImageUpload}
                onRemoveImage={onRemoveImage}
                disabled={isDisabled}
            />

            <div className="form-actions">
                <button 
                    type="submit" 
                    className="btn-submit"
                    disabled={isDisabled}
                >
                    {loading ? 'Guardando Producto...' : 'Guardar Producto'}
                </button>
            </div>
        </form>
    );
};

export default ProductoForm; 
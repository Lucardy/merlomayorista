import React from 'react';
import Button from '../../UI/Button/Button';
import { FaPlus, FaFilter, FaTimes, FaFileExcel, FaImages, FaSitemap } from 'react-icons/fa';
import { useAuth } from '../../../context/AuthContext';

const CatalogoHeader = ({
  isAuthenticated,
  isMobile,
  mostrarFiltros,
  onToggleFiltros,
  onOpenCrearProducto,
  onOpenCrearCategoria,
  onOpenImportarExcel,
  onOpenGestionImagenes,
  onOpenImportarConRubros,
}) => {
  const { user } = useAuth();
  const isAdmin = user?.rol_nombre === 'admin';
  return (
    <div className="catalogo-header">
      <h1>Catálogo de Productos</h1>
      {isAuthenticated && isAdmin && (
        <div className="catalogo-actions">
          <Button color="minimal" size="md" icon={<FaPlus />} onClick={onOpenCrearProducto}>
            Crear producto
          </Button>
          <Button color="minimal" size="md" icon={<FaPlus />} onClick={onOpenCrearCategoria}>
            Crear categoría
          </Button>
          <Button color="minimal" size="md" icon={<FaFileExcel />} onClick={onOpenImportarExcel}>
            Importar por Rubro
          </Button>
          <Button color="minimal" size="md" icon={<FaSitemap />} onClick={onOpenImportarConRubros}>
            Importar Estructura Completa del Catálogo
          </Button>
          <Button color="minimal" size="md" icon={<FaImages />} onClick={onOpenGestionImagenes}>
            Gestionar Imágenes
          </Button>
        </div>
      )}
      {isMobile && (
        <button
          className="btn-filtros"
          onClick={onToggleFiltros}
          aria-label={mostrarFiltros ? 'Ocultar filtros' : 'Mostrar filtros'}
          aria-expanded={mostrarFiltros}
        >
          {mostrarFiltros ? <FaTimes /> : <FaFilter />}
          {mostrarFiltros ? 'Ocultar Filtros' : 'Filtros'}
        </button>
      )}
    </div>
  );
};

export default CatalogoHeader;



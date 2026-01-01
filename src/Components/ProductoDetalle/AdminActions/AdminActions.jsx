import React from 'react';
import Button from '../../UI/Button/Button';
import { FaEdit, FaTrash } from 'react-icons/fa';

const AdminActions = ({ isAdmin, onEditar, onEliminar }) => {
  if (!isAdmin) return null;
  return (
    <div className="producto-detalle-admin">
      <Button color="secondary" icon={<FaEdit />} onClick={onEditar}>
        Editar Producto
      </Button>
      <Button color="danger" icon={<FaTrash />} onClick={onEliminar}>
        Eliminar Producto
      </Button>
    </div>
  );
};

export default AdminActions;



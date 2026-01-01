import React, { useEffect, useState } from 'react';
import { bannersService } from '../../../services/api';
import './CarouselAdmin.css';
import { useToast } from '../../../context/ToastContext';
import { useAuth } from '../../../context/AuthContext';
import { FaArrowUp, FaArrowDown, FaTrash, FaPen, FaEye, FaEyeSlash, FaSave, FaTimes, FaLink } from 'react-icons/fa';
import { buildBannerImageUrl } from '../../../config/api';

const MAX_BANNERS = 10;

const CarouselAdmin = () => {
  const { isAuthenticated, user } = useAuth();
  const { showSuccess, showError } = useToast();
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [subiendo, setSubiendo] = useState(false);
  const [progreso, setProgreso] = useState(0);
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState({ titulo: '', descripcion: '', url: '' });

  const esAdmin = isAuthenticated && user?.rol_nombre === 'admin';

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await bannersService.listar(true);
      setBanners(res.data?.data || []);
    } catch (e) {
      showError('Error al cargar banners');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleToggle = async (banner) => {
    try {
      await bannersService.actualizar(banner.id, { ...banner, activo: banner.activo ? 0 : 1 });
      showSuccess('Estado actualizado');
      fetchData();
    } catch (e) { showError('No se pudo actualizar'); }
  };

  const handleEliminar = async (id) => {
    if (!confirm('¿Eliminar banner?')) return;
    try {
      await bannersService.eliminar(id);
      showSuccess('Banner eliminado');
      fetchData();
    } catch (e) { showError('No se pudo eliminar'); }
  };

  const handleOrden = async (id, delta) => {
    const b = banners.find(x => x.id === id);
    if (!b) return;
    const nuevo = Math.max(0, (b.orden || 0) + delta);
    try {
      await bannersService.actualizar(id, { ...b, orden: nuevo });
      fetchData();
    } catch (e) { showError('No se pudo cambiar el orden'); }
  };

  // Drag & Drop reordenamiento
  const [dragId, setDragId] = useState(null);
  const handleDragStart = (id) => setDragId(id);
  const handleDragOver = (e) => e.preventDefault();
  const handleDrop = async (idDestino) => {
    if (dragId == null || dragId === idDestino) return;
    const src = banners.find(b => b.id === dragId);
    const dst = banners.find(b => b.id === idDestino);
    if (!src || !dst) return;
    try {
      // Intercambiar órdenes
      await Promise.all([
        bannersService.actualizar(src.id, { ...src, orden: dst.orden ?? 0 }),
        bannersService.actualizar(dst.id, { ...dst, orden: src.orden ?? 0 })
      ]);
      fetchData();
    } catch (e) { showError('No se pudo reordenar'); }
    finally { setDragId(null); }
  };

  const handleSubir = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (banners.length >= MAX_BANNERS) { showError('Máximo 10 banners'); return; }
    const form = new FormData();
    form.append('imagen', file);
    setSubiendo(true);
    setProgreso(0);
    try {
      const upload = await bannersService.subirImagen(form, {
        onUploadProgress: (evt) => {
          if (evt.total) setProgreso(Math.round((evt.loaded * 100) / evt.total));
        }
      });
      const ruta = upload.data?.data?.ruta;
      const nuevo = { imagen: ruta, titulo: '', descripcion: '', url: '', orden: (banners.length || 0), activo: 1 };
      await bannersService.crear(nuevo);
      showSuccess('Banner creado');
      fetchData();
    } catch (e) { showError('Error al subir/crear banner'); }
    finally { setSubiendo(false); setProgreso(0); e.target.value = ''; }
  };

  if (!esAdmin) return null;
  if (loading) return <div className="banner-admin">Cargando…</div>;

  return (
    <div className="banner-admin">
      <div className="admin-header">
        <h3>Administrar Banners</h3>
        <label className={`upload-btn ${subiendo ? 'disabled' : ''}`}>
          <input type="file" accept="image/*" onChange={handleSubir} disabled={subiendo || banners.length >= MAX_BANNERS} />
          {subiendo ? `Subiendo… ${progreso}%` : 'Subir imagen'}
        </label>
      </div>
      <div className="admin-grid">
        {banners.map(b => {
          const imgUrl = b.imagen?.startsWith('http')
            ? b.imagen
            : buildBannerImageUrl(b.imagen);
          const isEditing = editingId === b.id;
          return (
            <div
              key={b.id}
              className="admin-card"
              draggable
              onDragStart={() => handleDragStart(b.id)}
              onDragOver={handleDragOver}
              onDrop={() => handleDrop(b.id)}
            >
              <div className="thumb">
                <img src={imgUrl} alt={b.titulo || 'banner'} />
                <div className="thumb-overlay" />
                <div className="badges">
                  <span className="badge order">#{b.orden ?? 0}</span>
                  <span className={`badge estado ${b.activo ? 'on' : 'off'}`}>{b.activo ? 'Activo' : 'Inactivo'}</span>
                </div>
                <div className="actions">
                  <button title="Subir orden" onClick={() => handleOrden(b.id, -1)}><FaArrowUp /></button>
                  <button title="Bajar orden" onClick={() => handleOrden(b.id, 1)}><FaArrowDown /></button>
                  <button title="Editar" onClick={() => { setEditingId(b.id); setDraft({ titulo: b.titulo || '', descripcion: b.descripcion || '', url: b.url || '' }); }}><FaPen /></button>
                  <button title={b.activo ? 'Desactivar' : 'Activar'} onClick={() => handleToggle(b)}>{b.activo ? <FaEye /> : <FaEyeSlash />}</button>
                  <button className="danger" title="Eliminar" onClick={() => handleEliminar(b.id)}><FaTrash /></button>
                </div>
              </div>
              {isEditing && (
                <div className="edit-panel">
                  <div className="fields">
                    <input className="field" type="text" placeholder="Título" value={draft.titulo} onChange={e => setDraft(prev => ({ ...prev, titulo: e.target.value }))} />
                    <input className="field" type="url" placeholder="URL (opcional)" value={draft.url} onChange={e => setDraft(prev => ({ ...prev, url: e.target.value }))} />
                    <textarea className="field" rows={2} placeholder="Descripción (opcional)" value={draft.descripcion} onChange={e => setDraft(prev => ({ ...prev, descripcion: e.target.value }))} />
                  </div>
                  <div className="edit-actions">
                    <button className="save" onClick={async () => { try { await bannersService.actualizar(b.id, { ...b, ...draft }); showSuccess('Banner actualizado'); setEditingId(null); fetchData(); } catch (e) { showError('No se pudo guardar'); } }}><FaSave /> Guardar</button>
                    <button className="cancel" onClick={() => setEditingId(null)}><FaTimes /> Cancelar</button>
                    {draft.url && (<a className="link-preview" href={draft.url} target="_blank" rel="noreferrer noopener"><FaLink /> Ver</a>)}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <p className="hint">Máximo {MAX_BANNERS} banners. Recomendado 1600x600 px, JPG/PNG.</p>
    </div>
  );
};

export default CarouselAdmin;



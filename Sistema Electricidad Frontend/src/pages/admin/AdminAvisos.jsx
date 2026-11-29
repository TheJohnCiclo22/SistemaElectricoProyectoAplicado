import { useCallback, useEffect, useState } from 'react';
import {
  actualizarAviso,
  cambiarEstadoAviso,
  crearAviso,
  getAvisosAdmin,
  getSectores,
  mensajeDeError,
} from '../../services/api';
import { TIPOS_AVISO, etiqueta, fechaUtc } from '../../utils/formato';

const FORM_VACIO = { titulo: '', mensaje: '', tipo: 'Informativo', sectorAfectado: 'General', activo: true };

export default function AdminAvisos() {
  const [avisos, setAvisos] = useState(null);
  const [sectores, setSectores] = useState(['General']);
  const [form, setForm] = useState(FORM_VACIO);
  const [editandoId, setEditandoId] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');

  const cargar = useCallback(
    () => getAvisosAdmin().then(setAvisos).catch((err) => setError(mensajeDeError(err))),
    []
  );

  useEffect(() => {
    cargar();
    getSectores()
      .then((lista) => {
        const nombres = (Array.isArray(lista) ? lista : [])
          .map((s) => (typeof s === 'string' ? s : s?.nombreCompleto))
          .filter((nombre) => Boolean(nombre) && nombre !== 'General');
        setSectores(['General', ...new Set(nombres)]);
      })
      .catch(() => {});
  }, [cargar]);

  const cambiar = (campo) => (e) => setForm({ ...form, [campo]: e.target.value });

  const cancelar = () => {
    setForm(FORM_VACIO);
    setEditandoId(null);
    setError('');
  };

  const editar = (aviso) => {
    setEditandoId(aviso.id);
    if (aviso.sectorAfectado && !sectores.includes(aviso.sectorAfectado)) {
      setSectores((prev) => [...prev, aviso.sectorAfectado]);
    }
    setForm({
      titulo: aviso.titulo,
      mensaje: aviso.mensaje,
      tipo: aviso.tipo,
      sectorAfectado: aviso.sectorAfectado,
      activo: aviso.activo,
    });
    setError('');
    setExito('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  async function guardar(e) {
    e.preventDefault();
    setError('');
    setExito('');

    if (form.titulo.trim().length < 3) return setError('El título debe tener al menos 3 caracteres.');
    if (form.mensaje.trim().length < 5) return setError('Escribe el mensaje del aviso.');

    setEnviando(true);
    try {
      if (editandoId) {
        await actualizarAviso(editandoId, form);
      } else {
        await crearAviso(form);
      }
      setExito(editandoId ? 'Aviso actualizado.' : 'Aviso publicado.');
      cancelar();
      await cargar();
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setEnviando(false);
    }
  }

  async function alternar(aviso) {
    setError('');
    setExito('');
    try {
      await cambiarEstadoAviso(aviso.id, !aviso.activo);
      setExito(aviso.activo ? 'Aviso desactivado.' : 'Aviso activado.');
      await cargar();
    } catch (err) {
      setError(mensajeDeError(err));
    }
  }

  return (
    <>
      <header className="admin-header">
        <div>
          <span className="admin-eyebrow">Comunicación operativa · Lumora</span>
          <h1>Avisos del servicio</h1>
          <p>Publica cortes programados, interrupciones y comunicados filtrados por sector.</p>
        </div>
      </header>

      {exito && <p className="admin-ok" role="status">{exito}</p>}

      <div className="admin-grid">
        <form className="panel admin-sticky-form" onSubmit={guardar} noValidate>
          <div className="panel-heading">
            <div>
              <p className="section-eyebrow">{editandoId ? 'Edición' : 'Nuevo comunicado'}</p>
              <h2>{editandoId ? 'Editar aviso' : 'Publicar aviso'}</h2>
            </div>
          </div>

          {error && <p className="admin-error">{error}</p>}

          <div className="form-field">
            <label htmlFor="aviso-titulo">Título</label>
            <input
              id="aviso-titulo"
              className="form-control"
              placeholder="Ej. Mantenimiento preventivo en red media"
              value={form.titulo}
              onChange={cambiar('titulo')}
            />
          </div>

          <div className="form-field">
            <label htmlFor="aviso-mensaje">Mensaje</label>
            <textarea
              id="aviso-mensaje"
              className="form-control form-textarea"
              rows={4}
              placeholder="Detalla horario estimado, trabajos a realizar y recomendaciones..."
              value={form.mensaje}
              onChange={cambiar('mensaje')}
            />
          </div>

          <div className="form-field">
            <label htmlFor="aviso-tipo">Tipo</label>
            <select id="aviso-tipo" className="form-control" value={form.tipo} onChange={cambiar('tipo')}>
              {TIPOS_AVISO.map((t) => (
                <option key={t} value={t}>
                  {etiqueta(t)}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="aviso-sector">Sector afectado</label>
            <select
              id="aviso-sector"
              className="form-control"
              value={form.sectorAfectado}
              onChange={cambiar('sectorAfectado')}
            >
              {sectores.map((s) => (
                <option key={s} value={s}>
                  {s === 'General' ? 'General (Todos los sectores)' : s}
                </option>
              ))}
            </select>
          </div>

          <label className="admin-check">
            <input
              type="checkbox"
              checked={form.activo}
              onChange={(e) => setForm({ ...form, activo: e.target.checked })}
            />
            Visible para los clientes
          </label>

          <div className="admin-acciones-fila">
            <button type="submit" className="primary-button" disabled={enviando}>
              {enviando ? 'Guardando…' : editandoId ? 'Guardar cambios' : 'Publicar aviso'}
            </button>
            {editandoId && (
              <button type="button" className="boton-secundario" onClick={cancelar}>
                Cancelar
              </button>
            )}
          </div>
        </form>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <p className="section-eyebrow">Historial</p>
              <h2>Avisos publicados</h2>
            </div>
            <span className="count-badge">{avisos?.length ?? 0}</span>
          </div>

          {!avisos && <p className="admin-vacio">Cargando avisos…</p>}
          {avisos?.length === 0 && <p className="admin-vacio">Todavía no hay avisos publicados.</p>}

          {avisos?.length > 0 && (
            <div className="admin-tabla-wrap">
              <table className="admin-tabla">
                <thead>
                  <tr>
                    <th>Aviso</th>
                    <th>Sector</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {avisos.map((a) => (
                    <tr key={a.id}>
                      <td>
                        <strong>{a.titulo}</strong>
                        <p className="admin-meta">
                          {etiqueta(a.tipo)} · Publicado el {fechaUtc(a.fechaPublicacion)}
                        </p>
                      </td>
                      <td>
                        <span className="admin-sector-pill">{a.sectorAfectado}</span>
                      </td>
                      <td>
                        <span className={`status-badge ${a.activo ? 'status-resolved' : 'status-pending'}`}>
                          {a.activo ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td>
                        <div className="admin-acciones-fila">
                          <button type="button" className="boton-secundario" onClick={() => editar(a)}>
                            Editar
                          </button>
                          <button type="button" className="boton-secundario" onClick={() => alternar(a)}>
                            {a.activo ? 'Desactivar' : 'Activar'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
import { useCallback, useEffect, useState } from 'react';
import { cambiarEstadoReporte, getReportesAdmin, mensajeDeError } from '../../services/api';
import { ESTADOS_REPORTE, claseEstado, etiqueta, fechaUtc } from '../../utils/formato';

const API_ORIGIN = import.meta.env.VITE_API_ORIGIN ?? 'https://localhost:7044';

function TarjetaReporte({ reporte, alActualizar }) {
  const [estado, setEstado] = useState('');
  const [nota, setNota] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  async function actualizar() {
    setEnviando(true);
    setError('');
    try {
      await cambiarEstadoReporte(reporte.id, estado, nota);
      setEstado('');
      setNota('');
      await alActualizar();
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <article className="panel admin-reporte">
      <div className="admin-reporte-cabecera">
        <div>
          <h3>{etiqueta(reporte.tipo)}</h3>
          <div className="admin-datos">
            <span>{reporte.nombreCliente}</span>
            <span>Contrato {reporte.numeroContrato}</span>
            <span>{reporte.sector}</span>
            <span>Recibido el {fechaUtc(reporte.fechaCreacion)}</span>
          </div>
        </div>
        <span className={`status-badge ${claseEstado(reporte.estado)}`}>{etiqueta(reporte.estado)}</span>
      </div>

      <p className="report-description">{reporte.descripcion}</p>

      {reporte.imagenUrl && (
        <div className="admin-reporte-evidencia">
          <a
            href={`${API_ORIGIN}${reporte.imagenUrl}`}
            target="_blank"
            rel="noreferrer"
            className="report-image-link"
            title="Abrir imagen en tamaño completo"
          >
            <img
              src={`${API_ORIGIN}${reporte.imagenUrl}`}
              alt={`Evidencia del reporte ${reporte.id}`}
            />
          </a>
        </div>
      )}

      {reporte.notaSeguimiento && (
        <div className="follow-up-note">
          <strong>Nota de seguimiento</strong>
          <p>{reporte.notaSeguimiento}</p>
        </div>
      )}

      {error && <p className="admin-error">{error}</p>}

      {reporte.siguientes.length > 0 ? (
        <div className="admin-controles">
          <select
            className="form-control"
            aria-label="Nuevo estado"
            value={estado}
            onChange={(e) => setEstado(e.target.value)}
          >
            <option value="">Cambiar estado a…</option>
            {reporte.siguientes.map((s) => (
              <option key={s} value={s}>
                {etiqueta(s)}
              </option>
            ))}
          </select>
          <input
            className="form-control"
            aria-label="Nota de seguimiento"
            placeholder="Nota de seguimiento (opcional)"
            value={nota}
            onChange={(e) => setNota(e.target.value)}
          />
          <button type="button" className="primary-button" disabled={!estado || enviando} onClick={actualizar}>
            {enviando ? 'Guardando…' : 'Actualizar'}
          </button>
        </div>
      ) : (
        <p className="admin-meta">Este reporte está cerrado y no admite más cambios.</p>
      )}
    </article>
  );
}

export default function AdminReportes() {
  const [reportes, setReportes] = useState(null);
  const [filtro, setFiltro] = useState('');
  const [error, setError] = useState('');

  const cargar = useCallback(
    () => getReportesAdmin().then(setReportes).catch((err) => setError(mensajeDeError(err))),
    []
  );

  useEffect(() => {
    cargar();
  }, [cargar]);

  const visibles = reportes ? reportes.filter((r) => !filtro || r.estado === filtro) : [];

  return (
    <>
      <header className="admin-header">
        <div>
          <span className="admin-eyebrow">Soporte técnico · Lumora</span>
          <h1>Reportes e incidencias</h1>
          <p>Revisa las incidencias de los clientes y actualiza su estado. El cliente verá cada cambio.</p>
        </div>
      </header>

      {error && <p className="admin-error">{error}</p>}

      <div className="admin-filtros">
        <label htmlFor="filtro-estado">Estado</label>
        <select
          id="filtro-estado"
          className="form-control admin-filtro"
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
        >
          <option value="">Todos</option>
          {ESTADOS_REPORTE.map((s) => (
            <option key={s} value={s}>
              {etiqueta(s)}
            </option>
          ))}
        </select>
        <span className="count-badge">{visibles.length}</span>
      </div>

      {!reportes && !error && <p className="admin-vacio">Cargando reportes…</p>}
      {reportes && visibles.length === 0 && <p className="admin-vacio">No hay reportes con este estado.</p>}

      <div className="admin-lista-reportes">
        {visibles.map((r) => (
          <TarjetaReporte key={r.id} reporte={r} alActualizar={cargar} />
        ))}
      </div>
    </>
  );
}
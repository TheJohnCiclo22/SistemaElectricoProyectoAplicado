import { useCallback, useEffect, useState } from 'react';
import {
  aprobarSolicitudAdmin,
  getSolicitudesAdmin,
  mensajeDeError,
  rechazarSolicitudAdmin,
} from '../../services/api';
import { fechaUtc } from '../../utils/formato';

function TarjetaSolicitud({ solicitud, alActualizar, alNotificar }) {
  const [rechazando, setRechazando] = useState(false);
  const [motivo, setMotivo] = useState('');
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState('');

  async function aprobar() {
    if (!window.confirm(`¿Aprobar la solicitud de ${solicitud.nombreCompleto} y generar su contrato?`)) return;
    setProcesando(true);
    setError('');
    try {
      const resp = await aprobarSolicitudAdmin(solicitud.id);
      alNotificar(`Solicitud aprobada. Se creó el contrato ${resp.numeroContratoGenerado} para ${resp.nombreCompleto}.`);
      await alActualizar();
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setProcesando(false);
    }
  }

  async function rechazar(e) {
    e.preventDefault();
    if (motivo.trim().length < 5) {
      setError('Escribe un motivo de rechazo de al menos 5 caracteres.');
      return;
    }
    setProcesando(true);
    setError('');
    try {
      await rechazarSolicitudAdmin(solicitud.id, motivo.trim());
      alNotificar(`Solicitud de ${solicitud.nombreCompleto} rechazada.`);
      setRechazando(false);
      setMotivo('');
      await alActualizar();
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setProcesando(false);
    }
  }

  const badgeClase =
    solicitud.estado === 'Aprobada'
      ? 'status-resolved'
      : solicitud.estado === 'Rechazada'
      ? 'admin-badge-rechazada'
      : 'status-pending';

  return (
    <article className="panel admin-reporte">
      <div className="admin-reporte-cabecera">
        <div>
          <h3>{solicitud.nombreCompleto}</h3>
          <div className="admin-datos">
            <span>{solicitud.email}</span>
            <span>{solicitud.sector}</span>
            <span>Solicitado el {fechaUtc(solicitud.fechaSolicitud)}</span>
          </div>
        </div>
        <span className={`status-badge ${badgeClase}`}>{solicitud.estado}</span>
      </div>

      <p className="report-description">
        <strong>Dirección del servicio:</strong> {solicitud.direccion}
      </p>

      {solicitud.estado === 'Aprobada' && (
        <div className="follow-up-note">
          <strong>Contrato generado: {solicitud.numeroContratoGenerado}</strong>
          <p>
            Aprobada el {fechaUtc(solicitud.fechaResolucion)}
            {solicitud.resueltoPor ? ` por ${solicitud.resueltoPor}` : ''}.
          </p>
        </div>
      )}

      {solicitud.estado === 'Rechazada' && (
        <div className="admin-nota-rechazo">
          <strong>Motivo de rechazo</strong>
          <p>{solicitud.motivoRechazo}</p>
          <span className="admin-meta">
            Rechazada el {fechaUtc(solicitud.fechaResolucion)}
            {solicitud.resueltoPor ? ` por ${solicitud.resueltoPor}` : ''}
          </span>
        </div>
      )}

      {error && <p className="admin-error">{error}</p>}

      {solicitud.estado === 'Pendiente' && !rechazando && (
        <div className="admin-acciones-fila" style={{ marginTop: '14px' }}>
          <button type="button" className="primary-button" disabled={procesando} onClick={aprobar}>
            {procesando ? 'Procesando…' : 'Aprobar y crear contrato'}
          </button>
          <button
            type="button"
            className="boton-secundario"
            disabled={procesando}
            onClick={() => {
              setRechazando(true);
              setError('');
            }}
          >
            Rechazar solicitud
          </button>
        </div>
      )}

      {solicitud.estado === 'Pendiente' && rechazando && (
        <form onSubmit={rechazar} className="admin-controles" style={{ maxWidth: 'none' }}>
          <input
            className="form-control"
            style={{ gridColumn: '1 / 3' }}
            placeholder="Motivo del rechazo (ej. Zona fuera de cobertura o dirección incompleta)"
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            maxLength={500}
            required
          />
          <div className="admin-acciones-fila">
            <button type="submit" className="primary-button" disabled={procesando}>
              {procesando ? 'Guardando…' : 'Confirmar rechazo'}
            </button>
            <button
              type="button"
              className="boton-secundario"
              disabled={procesando}
              onClick={() => {
                setRechazando(false);
                setError('');
              }}
            >
              Cancelar
            </button>
          </div>
        </form>
      )}
    </article>
  );
}

export default function AdminSolicitudes() {
  const [solicitudes, setSolicitudes] = useState(null);
  const [filtro, setFiltro] = useState('Pendiente');
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');

  const cargar = useCallback(
    () => getSolicitudesAdmin().then(setSolicitudes).catch((err) => setError(mensajeDeError(err))),
    []
  );

  useEffect(() => {
    cargar();
  }, [cargar]);

  const visibles = solicitudes ? solicitudes.filter((s) => !filtro || s.estado === filtro) : [];

  return (
    <>
      <header className="admin-header">
        <div>
          <span className="admin-eyebrow">Altas y validación · Lumora</span>
          <h1>Solicitudes de suministro</h1>
          <p>Revisa las solicitudes de nuevos abonados y activa su cuenta y contrato eléctrico.</p>
        </div>
      </header>

      {error && <p className="admin-error">{error}</p>}
      {exito && <p className="admin-ok" role="status">{exito}</p>}

      <div className="admin-filtros">
        <label htmlFor="filtro-solicitud">Estado</label>
        <select
          id="filtro-solicitud"
          className="form-control admin-filtro"
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
        >
          <option value="">Todas</option>
          <option value="Pendiente">Pendientes</option>
          <option value="Aprobada">Aprobadas</option>
          <option value="Rechazada">Rechazadas</option>
        </select>
        <span className="count-badge">{visibles.length}</span>
      </div>

      {!solicitudes && !error && <p className="admin-vacio">Cargando solicitudes…</p>}
      {solicitudes && visibles.length === 0 && (
        <p className="admin-vacio">No hay solicitudes en este estado.</p>
      )}

      <div className="admin-lista-reportes">
        {visibles.map((s) => (
          <TarjetaSolicitud
            key={s.id}
            solicitud={s}
            alActualizar={cargar}
            alNotificar={(msg) => setExito(msg)}
          />
        ))}
      </div>
    </>
  );
}
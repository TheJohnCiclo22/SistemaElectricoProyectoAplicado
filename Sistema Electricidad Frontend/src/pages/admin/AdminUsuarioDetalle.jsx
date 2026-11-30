import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  cambiarEstadoSuministroAdmin,
  eliminarSuministroAdmin,
  getUsuarioDetalleAdmin,
  mensajeDeError,
} from '../../services/api';
import { claseEstado, etiqueta, fechaUtc, moneda } from '../../utils/formato';

const API_ORIGIN = import.meta.env.VITE_API_ORIGIN ?? 'https://localhost:7044';

export default function AdminUsuarioDetalle() {
  const { id } = useParams();
  const [perfil, setPerfil] = useState(null);
  const [tab, setTab] = useState('suministros');
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
  const [procesandoId, setProcesandoId] = useState(null);

  const cargar = useCallback(() => {
    setError('');
    return getUsuarioDetalleAdmin(id)
      .then(setPerfil)
      .catch((err) => setError(mensajeDeError(err, 'No se pudo cargar el expediente del usuario.')));
  }, [id]);

  useEffect(() => {
    setPerfil(null);
    cargar();
  }, [cargar]);

  async function alternarSuministro(s) {
    setError('');
    setExito('');

    let motivo = null;
    if (s.activo) {
      motivo = window.prompt(
        `Indica el motivo para inactivar el contrato ${s.numeroContrato} (ej. Falta de pago):`
      );
      if (motivo === null) return;
      if (motivo.trim().length < 5) {
        setError('El motivo de inactivación debe tener al menos 5 caracteres.');
        return;
      }
    } else if (!window.confirm(`¿Reactivar el contrato ${s.numeroContrato}?`)) {
      return;
    }

    setProcesandoId(s.id);
    try {
      const resp = await cambiarEstadoSuministroAdmin(s.id, !s.activo, motivo);
      setExito(resp.mensaje);
      await cargar();
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setProcesandoId(null);
    }
  }

  async function quitarSuministro(s) {
    setError('');
    setExito('');
    if (!window.confirm(`¿Eliminar definitivamente el contrato ${s.numeroContrato}? Solo es posible si no tiene facturas ni reportes.`)) {
      return;
    }

    setProcesandoId(s.id);
    try {
      const resp = await eliminarSuministroAdmin(s.id);
      setExito(resp.mensaje);
      await cargar();
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setProcesandoId(null);
    }
  }

  const esPersonal = perfil && perfil.rol !== 'Cliente';

  return (
    <>
      <header className="admin-header">
        <div>
          <span className="admin-eyebrow">
            {esPersonal ? 'Expediente de personal · Lumora' : 'Expediente de cliente · Lumora'}
          </span>
          <h1>{perfil ? perfil.nombreCompleto : 'Perfil de usuario'}</h1>
          {perfil && (
            <p>
              {perfil.email} · Rol: <strong>{perfil.rol}</strong> · Registrado el {fechaUtc(perfil.fechaCreacion)}
            </p>
          )}
        </div>

        <Link to="/admin/usuarios" className="boton-secundario" style={{ textDecoration: 'none', minHeight: '40px' }}>
          ← Volver a usuarios
        </Link>
      </header>

      {error && <p className="admin-error">{error}</p>}
      {exito && <p className="admin-ok" role="status">{exito}</p>}

      {!perfil && !error && (
        <div className="admin-estado-carga" role="status">
          <span className="admin-spinner" aria-hidden="true" />
          <span>Cargando expediente completo…</span>
        </div>
      )}

      {perfil && esPersonal && (
        <>
          {perfil.suministros.length > 0 && (
            <p className="admin-nota-info">
              Esta cuenta conserva <strong>{perfil.suministros.length}</strong> suministro(s) oculto(s) de su etapa anterior como cliente. No aparecen en contratos activos mientras tenga rol {perfil.rol}, pero se conservarán si vuelve a ser Cliente.
            </p>
          )}

          <section className="admin-stats" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', marginBottom: '24px' }}>
            <article className="admin-stat">
              <span className="admin-stat-label">Acciones registradas</span>
              <strong>{perfil.actividad.length}</strong>
              <span className="admin-stat-detail">Últimos movimientos en panel</span>
            </article>

            <article className="admin-stat">
              <span className="admin-stat-label">Solicitudes aprobadas</span>
              <strong>{perfil.solicitudesAprobadas}</strong>
              <span className="admin-stat-detail">Contratos activados</span>
            </article>

            <article className="admin-stat">
              <span className="admin-stat-label">Solicitudes rechazadas</span>
              <strong>{perfil.solicitudesRechazadas}</strong>
              <span className="admin-stat-detail">Con motivo documentado</span>
            </article>
          </section>

          <section className="panel">
            <div className="panel-heading">
              <h2>Historial de actividad en el sistema</h2>
              <span className="count-badge">{perfil.actividad.length}</span>
            </div>

            {perfil.actividad.length === 0 ? (
              <p className="admin-vacio">Aún no hay acciones registradas para esta cuenta.</p>
            ) : (
              <div className="admin-tabla-wrap">
                <table className="admin-tabla">
                  <thead>
                    <tr>
                      <th>Fecha</th>
                      <th>Módulo</th>
                      <th>Acción</th>
                      <th>Detalle</th>
                    </tr>
                  </thead>
                  <tbody>
                    {perfil.actividad.map((a) => (
                      <tr key={a.id}>
                        <td style={{ whiteSpace: 'nowrap' }}>{fechaUtc(a.fechaUtc)}</td>
                        <td><span className="admin-sector-pill">{a.modulo}</span></td>
                        <td><strong>{a.accion}</strong></td>
                        <td>{a.detalle}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      {perfil && !esPersonal && (
        <>
          <section className="admin-stats" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', marginBottom: '24px' }}>
            <article className="admin-stat">
              <span className="admin-stat-label">Contratos asociados</span>
              <strong>{perfil.suministros.length}</strong>
              <span className="admin-stat-detail">
                {perfil.suministros.filter((s) => s.activo).length} activos
              </span>
            </article>

            <article className="admin-stat">
              <span className="admin-stat-label">Facturas pendientes</span>
              <strong>{perfil.facturasPendientes}</strong>
              <span className="admin-stat-detail">Pendientes o vencidas</span>
            </article>

            <article className="admin-stat admin-stat--destacada">
              <span className="admin-stat-label">Monto por cobrar</span>
              <strong>{moneda(perfil.montoPorCobrar)}</strong>
              <span className="admin-stat-detail">Saldo pendiente del cliente</span>
            </article>

            <article className="admin-stat">
              <span className="admin-stat-label">Total pagado / Reportes</span>
              <strong>{moneda(perfil.totalPagado)}</strong>
              <span className="admin-stat-detail">{perfil.reportesAbiertos} reportes abiertos</span>
            </article>
          </section>

          <div className="admin-tabs" role="tablist" aria-label="Secciones del expediente">
            <button type="button" role="tab" aria-selected={tab === 'suministros'} className={`admin-tab${tab === 'suministros' ? ' is-active' : ''}`} onClick={() => setTab('suministros')}>
              Suministros ({perfil.suministros.length})
            </button>
            <button type="button" role="tab" aria-selected={tab === 'facturas'} className={`admin-tab${tab === 'facturas' ? ' is-active' : ''}`} onClick={() => setTab('facturas')}>
              Facturas ({perfil.facturas.length})
            </button>
            <button type="button" role="tab" aria-selected={tab === 'pagos'} className={`admin-tab${tab === 'pagos' ? ' is-active' : ''}`} onClick={() => setTab('pagos')}>
              Pagos ({perfil.pagos.length})
            </button>
            <button type="button" role="tab" aria-selected={tab === 'reportes'} className={`admin-tab${tab === 'reportes' ? ' is-active' : ''}`} onClick={() => setTab('reportes')}>
              Reportes ({perfil.reportes.length})
            </button>
          </div>

          {tab === 'suministros' && (
            <section className="panel">
              <div className="panel-heading">
                <h2>Contratos y suministros</h2>
              </div>
              {perfil.suministros.length === 0 ? (
                <p className="admin-vacio">Este usuario no tiene contratos registrados.</p>
              ) : (
                <div className="admin-tabla-wrap">
                  <table className="admin-tabla">
                    <thead>
                      <tr>
                        <th>Contrato</th>
                        <th>Sector y dirección</th>
                        <th>Estado</th>
                        <th>Último consumo</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {perfil.suministros.map((s) => (
                        <tr key={s.id}>
                          <td><strong>{s.numeroContrato}</strong></td>
                          <td>
                            <span className="admin-sector-pill">{s.sector}</span>
                            <p className="admin-meta">{s.direccion}</p>
                          </td>
                          <td>
                            <span className={`status-badge ${s.activo ? 'status-resolved' : 'admin-badge-inactivo'}`}>
                              {s.activo ? 'Activo' : 'Inactivo'}
                            </span>
                            {!s.activo && s.motivoInactivacion && (
                              <p className="admin-meta">{s.motivoInactivacion}</p>
                            )}
                          </td>
                          <td>{s.ultimoConsumo ?? 'Sin lecturas'}</td>
                          <td>
                            <div className="admin-acciones-fila">
                              <button
                                type="button"
                                className="boton-secundario"
                                disabled={procesandoId === s.id}
                                onClick={() => alternarSuministro(s)}
                              >
                                {s.activo ? 'Inactivar' : 'Reactivar'}
                              </button>
                              <button
                                type="button"
                                className="boton-peligro-suave"
                                disabled={procesandoId === s.id || s.cantidadFacturas > 0 || s.cantidadConsumos > 0}
                                title={
                                  s.cantidadFacturas > 0 || s.cantidadConsumos > 0
                                    ? 'Tiene facturas o consumos históricos; usa Inactivar'
                                    : 'Eliminar contrato sin historial'
                                }
                                onClick={() => quitarSuministro(s)}
                              >
                                Quitar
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
          )}

          {tab === 'facturas' && (
            <section className="panel">
              <div className="panel-heading">
                <h2>Historial de facturas</h2>
              </div>
              {perfil.facturas.length === 0 ? (
                <p className="admin-vacio">No hay facturas emitidas para este usuario.</p>
              ) : (
                <div className="admin-tabla-wrap">
                  <table className="admin-tabla">
                    <thead>
                      <tr>
                        <th>Factura</th>
                        <th>Contrato</th>
                        <th>Emisión</th>
                        <th>Vencimiento</th>
                        <th>Monto</th>
                        <th>Estado</th>
                        <th>Documento</th>
                      </tr>
                    </thead>
                    <tbody>
                      {perfil.facturas.map((f) => (
                        <tr key={f.id}>
                          <td><strong>{f.numeroFactura}</strong></td>
                          <td>{f.numeroContrato}</td>
                          <td>{fechaUtc(f.fechaEmision)}</td>
                          <td>{fechaUtc(f.fechaVencimiento)}</td>
                          <td><strong>{moneda(f.monto)}</strong></td>
                          <td>
                            <span className={`status-badge ${f.estado === 'Pagada' ? 'status-resolved' : f.estado === 'Vencida' ? 'admin-badge-rechazada' : 'status-pending'}`}>
                              {f.estado}
                            </span>
                          </td>
                          <td>
                            <Link to={`/admin/facturas/${f.id}`} className="boton-secundario" style={{ textDecoration: 'none' }}>
                              Ver factura
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {tab === 'pagos' && (
            <section className="panel">
              <div className="panel-heading">
                <h2>Pagos registrados</h2>
              </div>
              {perfil.pagos.length === 0 ? (
                <p className="admin-vacio">No hay pagos registrados para este usuario.</p>
              ) : (
                <div className="admin-tabla-wrap">
                  <table className="admin-tabla">
                    <thead>
                      <tr>
                        <th>Referencia</th>
                        <th>Factura</th>
                        <th>Fecha</th>
                        <th>Método</th>
                        <th>Monto</th>
                        <th>Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {perfil.pagos.map((p) => (
                        <tr key={p.id}>
                          <td><strong>{p.referencia}</strong></td>
                          <td>{p.numeroFactura}</td>
                          <td>{fechaUtc(p.fechaPago)}</td>
                          <td>{p.metodo}</td>
                          <td><strong>{moneda(p.monto)}</strong></td>
                          <td>
                            <span className="status-badge status-resolved">{p.estado}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {tab === 'reportes' && (
            <div className="admin-lista-reportes">
              {perfil.reportes.length === 0 ? (
                <section className="panel">
                  <p className="admin-vacio">Este usuario no ha enviado reportes técnicos.</p>
                </section>
              ) : (
                perfil.reportes.map((r) => (
                  <article className="panel admin-reporte" key={r.id}>
                    <div className="admin-reporte-cabecera">
                      <div>
                        <h3>{etiqueta(r.tipo)}</h3>
                        <div className="admin-datos">
                          <span>Contrato {r.numeroContrato}</span>
                          <span>{r.sector}</span>
                          <span>Creado el {fechaUtc(r.fechaCreacion)}</span>
                        </div>
                      </div>
                      <span className={`status-badge ${claseEstado(r.estado)}`}>{etiqueta(r.estado)}</span>
                    </div>

                    <p className="report-description">{r.descripcion}</p>

                    {r.imagenUrl && (
                      <div className="admin-reporte-evidencia">
                        <a href={`${API_ORIGIN}${r.imagenUrl}`} target="_blank" rel="noreferrer" className="report-image-link">
                          <img src={`${API_ORIGIN}${r.imagenUrl}`} alt={`Evidencia reporte ${r.id}`} />
                        </a>
                      </div>
                    )}

                    {r.notaSeguimiento && (
                      <div className="follow-up-note">
                        <strong>Nota de seguimiento</strong>
                        <p>{r.notaSeguimiento}</p>
                      </div>
                    )}
                  </article>
                ))
              )}
            </div>
          )}
        </>
      )}
    </>
  );
}
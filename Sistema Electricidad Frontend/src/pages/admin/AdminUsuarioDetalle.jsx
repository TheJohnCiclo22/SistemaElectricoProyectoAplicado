import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getUsuarioDetalleAdmin, mensajeDeError } from '../../services/api';
import { claseEstado, etiqueta, fechaUtc, moneda } from '../../utils/formato';

const API_ORIGIN = import.meta.env.VITE_API_ORIGIN ?? 'https://localhost:7044';

export default function AdminUsuarioDetalle() {
  const { id } = useParams();
  const [perfil, setPerfil] = useState(null);
  const [tab, setTab] = useState('suministros');
  const [error, setError] = useState('');

  useEffect(() => {
    setPerfil(null);
    setError('');
    getUsuarioDetalleAdmin(id)
      .then(setPerfil)
      .catch((err) => setError(mensajeDeError(err, 'No se pudo cargar el expediente del usuario.')));
  }, [id]);

  return (
    <>
      <header className="admin-header">
        <div>
          <span className="admin-eyebrow">Expediente de usuario · Lumora</span>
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

      {!perfil && !error && (
        <div className="admin-estado-carga" role="status">
          <span className="admin-spinner" aria-hidden="true" />
          <span>Cargando expediente completo…</span>
        </div>
      )}

      {perfil && (
        <>
          <section className="admin-stats" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', marginBottom: '24px' }}>
            <article className="admin-stat">
              <span className="admin-stat-label">Contratos asociados</span>
              <strong>{perfil.suministros.length}</strong>
              <span className="admin-stat-detail">Suministros activos</span>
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
                        <th>Sector</th>
                        <th>Dirección</th>
                        <th>Último consumo</th>
                        <th>Facturas</th>
                      </tr>
                    </thead>
                    <tbody>
                      {perfil.suministros.map((s) => (
                        <tr key={s.id}>
                          <td><strong>{s.numeroContrato}</strong></td>
                          <td><span className="admin-sector-pill">{s.sector}</span></td>
                          <td>{s.direccion}</td>
                          <td>{s.ultimoConsumo ?? 'Sin lecturas'}</td>
                          <td>{s.cantidadFacturas}</td>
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
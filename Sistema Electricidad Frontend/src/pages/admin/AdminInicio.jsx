import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getResumenAdmin, mensajeDeError } from '../../services/api';
import { moneda } from '../../utils/formato';

const TARJETAS = [
  { clave: 'totalClientes', texto: 'Clientes registrados', detalle: 'Cuentas activas con rol de abonado' },
  { clave: 'totalSuministros', texto: 'Suministros', detalle: 'Contratos eléctricos vinculados', enlace: '/admin/suministros', accion: 'Ver suministros' },
  { clave: 'facturasPendientes', texto: 'Facturas por pagar', detalle: 'Comprobantes pendientes o vencidos' },
  { clave: 'solicitudesPendientes', texto: 'Solicitudes pendientes', detalle: 'Altas esperando revisión', enlace: '/admin/solicitudes', accion: 'Revisar solicitudes' },
  { clave: 'montoPorCobrar', texto: 'Monto por cobrar', detalle: 'Saldo acumulado sin liquidar', esMoneda: true, destacada: true },
  { clave: 'reportesAbiertos', texto: 'Reportes abiertos', detalle: 'Incidencias pendientes de resolución', enlace: '/admin/reportes', accion: 'Gestionar reportes' },
  { clave: 'avisosActivos', texto: 'Avisos activos', detalle: 'Comunicados visibles en el portal', enlace: '/admin/avisos', accion: 'Gestionar avisos' },
];

export default function AdminInicio() {
  const { usuario, esAdmin } = useAuth();
  const [resumen, setResumen] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getResumenAdmin()
      .then(setResumen)
      .catch((err) => setError(mensajeDeError(err)));
  }, []);

  return (
    <>
      <header className="admin-header">
        <div>
          <span className="admin-eyebrow">
            {esAdmin ? 'Panel de administración · Lumora' : 'Panel de gestión · Lumora'}
          </span>
          <h1>Estado global del sistema</h1>
          <p>
            Sesión iniciada como <strong>{usuario?.nombreCompleto}</strong>. Resumen operativo en tiempo real.
          </p>
        </div>
      </header>

      {error && (
        <p className="admin-error" role="alert">
          {error}
        </p>
      )}

      {!resumen && !error && (
        <div className="admin-estado-carga" role="status">
          <span className="admin-spinner" aria-hidden="true" />
          <span>Cargando métricas del sistema…</span>
        </div>
      )}

      {resumen && (
        <section className="admin-stats" aria-label="Indicadores generales">
          {TARJETAS.map((t) => (
            <article
              key={t.clave}
              className={`admin-stat${t.destacada ? ' admin-stat--destacada' : ''}`}
            >
              <div>
                <span className="admin-stat-label">{t.texto}</span>
                <strong>
                  {t.esMoneda ? moneda(resumen[t.clave]) : (resumen[t.clave] ?? 0)}
                </strong>
                <span className="admin-stat-detail">{t.detalle}</span>
              </div>

              {t.enlace && (
                <div className="admin-stat-footer">
                  <Link to={t.enlace}>
                    {t.accion} <span aria-hidden="true">→</span>
                  </Link>
                </div>
              )}
            </article>
          ))}
        </section>
      )}
    </>
  );
}
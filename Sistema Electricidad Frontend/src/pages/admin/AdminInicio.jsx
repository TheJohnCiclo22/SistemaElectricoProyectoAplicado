import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getResumenAdmin, mensajeDeError } from '../../services/api';
import { moneda } from '../../utils/formato';

const TARJETAS = [
  { clave: 'totalClientes', texto: 'Clientes registrados' },
  { clave: 'totalSuministros', texto: 'Suministros' },
  { clave: 'facturasPendientes', texto: 'Facturas por pagar' },
  { clave: 'montoPorCobrar', texto: 'Monto por cobrar', esMoneda: true },
  { clave: 'reportesAbiertos', texto: 'Reportes abiertos', enlace: '/admin/reportes', accion: 'Gestionar reportes' },
  { clave: 'avisosActivos', texto: 'Avisos activos', enlace: '/admin/avisos', accion: 'Gestionar avisos' },
];

export default function AdminInicio() {
  const { usuario } = useAuth();
  const [resumen, setResumen] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getResumenAdmin()
      .then(setResumen)
      .catch((err) => setError(mensajeDeError(err)));
  }, []);

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '24px' }}>
      <header style={{ marginBottom: '32px' }}>
        <p style={{ color: '#d97706', fontWeight: '600', fontSize: '0.85rem', textTransform: 'uppercase', marginBottom: '4px' }}>
          Panel de administración
        </p>
        <h1 style={{ fontSize: '2rem', color: '#0f172a', fontWeight: '700', marginBottom: '8px' }}>
          Estado Global del Sistema
        </h1>
        <p style={{ color: '#64748b', fontSize: '0.95ln' }}>
          Sesión iniciada como <strong>{usuario?.nombreCompleto}</strong>. Este es el estado actual del sistema.
        </p>
      </header>

      {error && (
        <div style={{ padding: '12px', borderRadius: '8px', marginBottom: '20px', backgroundColor: '#fee2e2', color: '#991b1b', fontSize: '0.9rem' }}>
          {error}
        </div>
      )}

      {!resumen && !error && (
        <div style={{ padding: '40px', textAlign: 'center', color: '#64748b', fontSize: '1rem' }}>
          Cargando resumen del sistema…
        </div>
      )}

      {resumen && (
        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
          {TARJETAS.map((t) => (
            <article 
              key={t.clave}
              style={{
                background: '#ffffff',
                padding: '24px',
                borderRadius: '12px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}
            >
              <div>
                <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '600', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>
                  {t.texto}
                </span>
                <strong style={{ fontSize: '2.2rem', color: '#0f172a', fontWeight: '700', lineHeight: '1.2' }}>
                  {t.esMoneda ? moneda(resumen[t.clave]) : (resumen[t.clave] ?? 0)}
                </strong>
              </div>

              {t.enlace && (
                <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #f1f5f9' }}>
                  <Link 
                    to={t.enlace}
                    style={{
                      color: '#0284c7',
                      fontWeight: '600',
                      fontSize: '0.9rem',
                      textDecoration: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    {t.accion} →
                  </Link>
                </div>
              )}
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
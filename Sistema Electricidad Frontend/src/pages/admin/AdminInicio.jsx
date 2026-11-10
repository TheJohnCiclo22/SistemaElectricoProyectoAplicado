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
    <>
      <header className="page-header">
        <h1>Panel de administración</h1>
        <p>Sesión iniciada como {usuario.nombreCompleto}. Este es el estado actual del sistema.</p>
      </header>

      {error && <p className="admin-error">{error}</p>}

      {!resumen && !error && <p className="admin-vacio">Cargando resumen…</p>}

      {resumen && (
        <section className="admin-stats">
          {TARJETAS.map((t) => (
            <article className="admin-stat" key={t.clave}>
              <strong>{t.esMoneda ? moneda(resumen[t.clave]) : resumen[t.clave]}</strong>
              <span>{t.texto}</span>
              {t.enlace && <Link to={t.enlace}>{t.accion}</Link>}
            </article>
          ))}
        </section>
      )}
    </>
  );
}

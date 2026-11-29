import { Link, useOutletContext } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import ConsumoChart from '../components/ConsumoChart';
import AvisosPanel from '../components/AvisosPanel';
import SinSuministros from '../components/SinSuministros';
import './Home.css';

export default function Home() {
  const { usuario } = useAuth();
  const { suministro } = useOutletContext();

  if (!suministro) return <SinSuministros />;

  const nombre = usuario.nombreCompleto.split(' ')[0];

  return (
    <div className="home-view">
      <header className="home-view-header">
        <div>
          <span className="home-view-eyebrow">Panel de cliente · Lumora</span>
          <h1>Hola, {nombre}</h1>
          <p>Este es el resumen de tu servicio eléctrico.</p>
        </div>

        <div className="home-view-header-actions">
          <Link className="home-header-link" to="/facturas">
            Historial de facturas →
          </Link>
        </div>
      </header>

      <section className="supply-card" aria-label="Información del suministro activo">
        <div className="supply-icon" aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            width="24"
            height="24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M13 2 4 14h7l-1 8 10-13h-7l1-7Z" />
          </svg>
        </div>

        <div className="supply-information">
          <p className="section-eyebrow">Ubicación del servicio</p>
          <h2>{suministro.direccion}</h2>
          <p className="supply-sector">Sector: {suministro.sector}</p>
        </div>

        <div className="contract-information">
          <span>Número de contrato</span>
          <strong>{suministro.numeroContrato}</strong>
        </div>
      </section>

      <div className="dashboard-layout">
        <div className="dashboard-main">
          <ConsumoChart consumos={suministro.consumos} />

          <div className="atajos">
            <Link className="primary-button" to="/facturas">
              Ver mis facturas
            </Link>
            <Link className="atajo-secundario" to="/reportes">
              Reportar una incidencia
            </Link>
          </div>
        </div>

        <aside className="dashboard-sidebar">
          <AvisosPanel />
        </aside>
      </div>
    </div>
  );
}
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSuministrosByUsuario } from '../services/api';
import ConsumoChart from '../components/ConsumoChart';
import ModuloReportes from '../components/ModuloReportes';
import AvisosPanel from '../components/AvisosPanel';
import '../styles/dashboard.css';

export default function Home() {
  const [suministros, setSuministros] = useState([]);
  const [suministroSeleccionado, setSuministroSeleccionado] =
    useState(null);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    getSuministrosByUsuario(2)
      .then((data) => {
        setSuministros(data);

        if (data.length > 0) {
          setSuministroSeleccionado(data[0]);
        }
      })
      .catch((err) => {
        console.error('Error al cargar suministros:', err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="loading-screen">
        <span className="loading-spinner" />
        <p>Cargando información del servicio...</p>
      </div>
    );
  }

  return (
    <main className="home-page">
      <header className="home-header">
        <div className="home-heading">
          <div className="brand-logo-small">
            <span className="brand-symbol">L</span>
            <span>Lumora</span>
          </div>

          <p className="home-eyebrow">PORTAL DE CLIENTE</p>
          <h1>Panel de control</h1>
          <p className="home-subtitle">
            Consulta tu consumo y gestiona tu servicio eléctrico.
          </p>
        </div>

        <div className="home-actions">
          {suministros.length > 0 && (
            <div className="select-wrapper">
              <label htmlFor="suministro-select">
                Servicio
              </label>

              <select
                id="suministro-select"
                className="supply-select"
                value={suministroSeleccionado?.id ?? ''}
                onChange={(e) => {
                  const seleccionado = suministros.find(
                    (s) => s.id === Number(e.target.value)
                  );

                  setSuministroSeleccionado(seleccionado ?? null);
                }}
              >
                {suministros.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.numeroContrato}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            className="primary-button"
            onClick={() => navigate('/facturas')}
          >
            Ver mis facturas
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </header>

      {suministroSeleccionado ? (
        <>
          <section className="supply-card">
            <div className="supply-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                width="25"
                height="25"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M13 2 4 14h7l-1 8 10-13h-7l1-7Z" />
              </svg>
            </div>

            <div className="supply-information">
              <p className="section-eyebrow">Ubicación del servicio</p>
              <h2>{suministroSeleccionado.direccion}</h2>
              <p className="supply-sector">
                Sector: {suministroSeleccionado.sector}
              </p>
            </div>

            <div className="contract-information">
              <span>Número de contrato</span>
              <strong>
                {suministroSeleccionado.numeroContrato}
              </strong>
            </div>
          </section>

          <div className="dashboard-layout">
            <div className="dashboard-main">
              <ConsumoChart
                consumos={suministroSeleccionado.consumos}
              />

              <ModuloReportes
                suministroId={suministroSeleccionado.id}
              />
            </div>

            <aside className="dashboard-sidebar">
              <AvisosPanel />
            </aside>
          </div>
        </>
      ) : (
        <section className="empty-state">
          <div className="empty-state-icon">⚡</div>
          <h2>No hay servicios registrados</h2>
          <p>
            No se encontraron suministros asociados a este usuario.
            Intenta más tarde o contacta con la compañía.
          </p>
        </section>
      )}

      <footer className="home-footer">
        <span>© Lumora · Portal de Cliente</span>
        <span>Gestión de servicios eléctricos</span>
      </footer>
    </main>
  );
}
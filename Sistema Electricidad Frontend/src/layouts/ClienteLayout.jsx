import { useCallback, useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getSuministrosByUsuario, mensajeDeError } from '../services/api.js';
import MarcaLumora from '../components/MarcaLumora';
import '../styles/dashboard.css';
import '../styles/layout.css';

export default function ClienteLayout() {
  const { usuario, cerrarSesion } = useAuth();
  const navigate = useNavigate();

  const [suministros, setSuministros] = useState([]);
  const [seleccionadoId, setSeleccionadoId] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const cargar = useCallback(() => {
    setCargando(true);
    setError('');
    return getSuministrosByUsuario(usuario.id)
      .then((datos) => {
        setSuministros(datos);
        setSeleccionadoId((actual) => actual ?? datos[0]?.id ?? null);
      })
      .catch((err) => setError(mensajeDeError(err, 'No se pudieron cargar tus servicios.')))
      .finally(() => setCargando(false));
  }, [usuario.id]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const suministro = suministros.find((s) => s.id === seleccionadoId) ?? suministros[0] ?? null;

  const salir = () => {
    cerrarSesion();
    navigate('/', { replace: true });
  };

  return (
    <>
      <header className="app-nav">
        <div className="app-nav-inner">
          <span className="app-brand">
            <MarcaLumora />
          </span>

          <nav className="app-links" aria-label="Principal">
            <NavLink to="/inicio">Panel</NavLink>
            <NavLink to="/facturas">Facturas</NavLink>
            <NavLink to="/reportes">Reportes</NavLink>
            <NavLink to="/avisos">Avisos</NavLink>
          </nav>

          <div className="app-derecha">
            {suministros.length > 1 && (
              <select
                className="app-select"
                aria-label="Contrato activo"
                value={suministro?.id ?? ''}
                onChange={(e) => setSeleccionadoId(Number(e.target.value))}
              >
                {suministros.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.numeroContrato}
                  </option>
                ))}
              </select>
            )}
            <span className="app-usuario">{usuario.nombreCompleto}</span>
            <button type="button" className="app-salir" onClick={salir}>
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>

      <main className="app-contenido">
        {cargando ? (
          <div className="loading-screen">
            <span className="loading-spinner" />
            <p>Cargando información del servicio...</p>
          </div>
        ) : error ? (
          <section className="panel">
            <p className="app-error">{error}</p>
            <button type="button" className="primary-button" onClick={cargar}>
              Reintentar
            </button>
          </section>
        ) : (
          <Outlet context={{ suministros, suministro, recargar: cargar }} />
        )}
      </main>

      <footer className="app-footer">
        <span>© Lumora · Portal de Cliente</span>
        <span>Gestión de servicios eléctricos</span>
      </footer>
    </>
  );
}

import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import MarcaLumora from '../components/MarcaLumora';
import '../styles/dashboard.css';
import '../styles/layout.css';
import '../styles/admin.css';

// Al añadir una sección nueva del panel, agrégala aquí y en App.jsx
const ENLACES_ADMIN = [
  { ruta: '/admin', texto: 'Resumen', fin: true },
  { ruta: '/admin/avisos', texto: 'Avisos' },
  { ruta: '/admin/suministros', texto: 'Suministros' },
  {ruta: '/admin/simular', texto: 'Simular Consumo' },
  { ruta: '/admin/reportes', texto: 'Reportes' },
  { ruta: '/admin/usuarios', texto: 'Usuarios' },
];

export default function AdminLayout() {
  const { usuario, cerrarSesion } = useAuth();
  const navigate = useNavigate();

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
            <span className="app-etiqueta">Administración</span>
          </span>

          <nav className="app-links" aria-label="Administración">
            {ENLACES_ADMIN.map((e) => (
              <NavLink key={e.ruta} to={e.ruta} end={e.fin}>
                {e.texto}
              </NavLink>
            ))}
          </nav>

          <div className="app-derecha">
            <span className="app-usuario">{usuario.nombreCompleto}</span>
            <button type="button" className="app-salir" onClick={salir}>
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>

      <main className="app-contenido">
        <Outlet />
      </main>
    </>
  );
}

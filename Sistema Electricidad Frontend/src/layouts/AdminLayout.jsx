import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import MarcaLumora from '../components/MarcaLumora';
import '../styles/dashboard.css';
import '../styles/layout.css';
import '../styles/admin.css';

// Al añadir una sección nueva del panel, agrégala aquí y en App.jsx.
// soloAdmin: el empleado no la ve ni puede entrar por URL (App.jsx y la API también lo impiden).
const ENLACES_ADMIN = [
  { ruta: '/admin', texto: 'Resumen', fin: true },
  { ruta: '/admin/solicitudes', texto: 'Solicitudes' },
  { ruta: '/admin/avisos', texto: 'Avisos' },
  { ruta: '/admin/suministros', texto: 'Suministros' },
  { ruta: '/admin/reportes', texto: 'Reportes' },
  { ruta: '/admin/simular', texto: 'Simular Consumo', soloAdmin: true },
  { ruta: '/admin/usuarios', texto: 'Usuarios', soloAdmin: true },
];

export default function AdminLayout() {
  const { usuario, esAdmin, cerrarSesion } = useAuth();
  const navigate = useNavigate();

  const salir = () => {
    cerrarSesion();
    navigate('/', { replace: true });
  };

  const enlaces = ENLACES_ADMIN.filter((e) => !e.soloAdmin || esAdmin);

  return (
    <>
      <header className="app-nav">
        <div className="app-nav-inner">
          <span className="app-brand">
            <MarcaLumora />
            <span className="app-etiqueta">{esAdmin ? 'Administración' : 'Gestión'}</span>
          </span>

          <nav className="app-links" aria-label={esAdmin ? 'Administración' : 'Gestión'}>
            {enlaces.map((e) => (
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

import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import MarcaLumora from '../components/MarcaLumora';
import '../styles/dashboard.css';
import '../styles/layout.css';

// Añadimos el enlace para la gestión de facturación/consumos
const ENLACES_ADMIN = [
  { ruta: '/admin', texto: 'Resumen', fin: true },
  { ruta: '/admin/facturacion', texto: 'Emitir Factura', fin: false } // <--- NUEVO ENLACE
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
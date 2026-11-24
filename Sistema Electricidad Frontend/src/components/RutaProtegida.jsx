import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Quien no ha iniciado sesión es enviado al login
const RUTA_ACCESO = '/acceso';

// rol="Cliente":       área de clientes (el personal va a su panel).
// rol="Personal":      empleados y administradores.
// rol="Administrador": solo administradores.
export default function RutaProtegida({ rol }) {
  const { usuario, esAdmin, esPersonal } = useAuth();

  if (!usuario) return <Navigate to={RUTA_ACCESO} replace />;

  if (rol === 'Cliente' && esPersonal) return <Navigate to="/admin" replace />;
  if (rol === 'Personal' && !esPersonal) return <Navigate to="/inicio" replace />;
  if (rol === 'Administrador' && !esAdmin) {
    return <Navigate to={esPersonal ? '/admin' : '/inicio'} replace />;
  }

  return <Outlet />;
}

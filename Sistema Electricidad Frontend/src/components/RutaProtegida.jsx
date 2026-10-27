import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// rol="Cliente": área de clientes (el administrador va a su panel).
// rol="Administrador": solo entra quien tenga ese rol.
export default function RutaProtegida({ rol }) {
  const { usuario, esAdmin } = useAuth();

  if (!usuario) return <Navigate to="/" replace />;
  if (rol === 'Administrador' && !esAdmin) return <Navigate to="/inicio" replace />;
  if (rol === 'Cliente' && esAdmin) return <Navigate to="/admin" replace />;

  return <Outlet />;
}

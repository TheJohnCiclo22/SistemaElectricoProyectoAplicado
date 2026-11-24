import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import RutaProtegida from './components/RutaProtegida';
import ClienteLayout from './layouts/ClienteLayout';
import AdminLayout from './layouts/AdminLayout';
import Bienvenida from './pages/Bienvenida';
import Login from './pages/Login';
import Home from './pages/Home';
import Facturas from './pages/Facturas';
import FacturaDetalle from './pages/FacturaDetalle';
import Reportes from './pages/Reportes';
import Avisos from './pages/Avisos';

import AdminInicio from './pages/admin/AdminInicio';
import AdminAvisos from './pages/admin/AdminAvisos';
import AdminReportes from './pages/admin/AdminReportes';
import AdminSuministros from './pages/admin/AdminSuministros';
import AdminUsuarios from './pages/admin/AdminUsuarios';
import AdminSimulacion from './pages/admin/AdminSimulacion';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Páginas públicas (visitante, sin sesión) */}
          <Route path="/" element={<Bienvenida />} />
          <Route path="/acceso" element={<Login />} />

          {/* Área de clientes */}
          <Route element={<RutaProtegida rol="Cliente" />}>
            <Route element={<ClienteLayout />}>
              <Route path="/inicio" element={<Home />} />
              <Route path="/facturas" element={<Facturas />} />
              <Route path="/facturas/:id" element={<FacturaDetalle />} />
              <Route path="/reportes" element={<Reportes />} />
              <Route path="/avisos" element={<Avisos />} />
            </Route>
          </Route>

          {/* Área de gestión: empleados y administradores */}
          <Route element={<RutaProtegida rol="Personal" />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin" element={<AdminInicio />} />
              <Route path="/admin/avisos" element={<AdminAvisos />} />
              <Route path="/admin/suministros" element={<AdminSuministros />} />
              <Route path="/admin/reportes" element={<AdminReportes />} />

              {/* Solo administradores */}
              <Route element={<RutaProtegida rol="Administrador" />}>
                <Route path="/admin/usuarios" element={<AdminUsuarios />} />
                <Route path="/admin/simular" element={<AdminSimulacion />} />
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

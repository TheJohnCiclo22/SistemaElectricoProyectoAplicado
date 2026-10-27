import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import RutaProtegida from './components/RutaProtegida';
import ClienteLayout from './layouts/ClienteLayout';
import AdminLayout from './layouts/AdminLayout';
import Login from './pages/Login';
import Home from './pages/Home';
import Facturas from './pages/Facturas';
import Reportes from './pages/Reportes';
import Avisos from './pages/Avisos';
import AdminInicio from './pages/admin/AdminInicio';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Login />} />

          {/* Área de clientes */}
          <Route element={<RutaProtegida rol="Cliente" />}>
            <Route element={<ClienteLayout />}>
              <Route path="/inicio" element={<Home />} />
              <Route path="/facturas" element={<Facturas />} />
              <Route path="/reportes" element={<Reportes />} />
              <Route path="/avisos" element={<Avisos />} />
            </Route>
          </Route>

          {/* Área de administración */}
          <Route element={<RutaProtegida rol="Administrador" />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin" element={<AdminInicio />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

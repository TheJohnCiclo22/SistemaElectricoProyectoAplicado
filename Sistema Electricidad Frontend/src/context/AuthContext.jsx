import { createContext, useContext, useState } from 'react';
import { CLAVE_SESION, login, registrar } from '../services/api';
import { esPersonal } from '../utils/roles';

const AuthContext = createContext(null);

// Recupera la sesión guardada, descartándola si ya venció
function leerSesion() {
  try {
    const sesion = JSON.parse(localStorage.getItem(CLAVE_SESION));
    if (!sesion?.token) return null;
    if (new Date(sesion.expira) <= new Date()) {
      localStorage.removeItem(CLAVE_SESION);
      return null;
    }
    return sesion;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [sesion, setSesion] = useState(leerSesion);

  const guardar = (datos) => {
    localStorage.setItem(CLAVE_SESION, JSON.stringify(datos));
    setSesion(datos);
    return datos.usuario;
  };

  const iniciarSesion = async (email, password) => guardar(await login(email, password));
  const crearCuenta = async (datos) => guardar(await registrar(datos));

  const cerrarSesion = () => {
    localStorage.removeItem(CLAVE_SESION);
    setSesion(null);
  };

  const usuario = sesion?.usuario ?? null;

  return (
    <AuthContext.Provider
      value={{
        usuario,
        esAdmin: usuario?.rol === 'Administrador',
        esEmpleado: usuario?.rol === 'Empleado',
        esPersonal: esPersonal(usuario?.rol),
        iniciarSesion,
        crearCuenta,
        cerrarSesion,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

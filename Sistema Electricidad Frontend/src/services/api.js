import axios from 'axios';

export const CLAVE_SESION = 'lumora_sesion';

const api = axios.create({
  baseURL: 'https://localhost:7044/api', // Reemplaza por tu puerto local de .NET
  headers: {
    'Content-Type': 'application/json',
  },
});

// Adjunta el token de la sesión en cada petición
api.interceptors.request.use((config) => {
  try {
    const sesion = JSON.parse(localStorage.getItem(CLAVE_SESION));
    if (sesion?.token) config.headers.Authorization = `Bearer ${sesion.token}`;
  } catch {
    /* sesión ilegible: se envía sin token */
  }
  return config;
});

// Si el token venció o no es válido, se cierra la sesión y se vuelve al acceso
api.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    const esDeAcceso = error.config?.url?.startsWith('/auth/');
    if (error.response?.status === 401 && !esDeAcceso) {
      localStorage.removeItem(CLAVE_SESION);
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// Texto legible para mostrar al usuario cuando una petición falla
export const mensajeDeError = (error, porDefecto = 'No se pudo completar la operación.') => {
  if (!error.response) {
    return 'No se pudo conectar con el servidor. Comprueba que la API esté en ejecución.';
  }
  return error.response.data?.mensaje ?? porDefecto;
};

// Autenticación
export const login = async (email, password) => {
  const res = await api.post('/auth/login', { email, password });
  return res.data;
};

export const registrar = async (datos) => {
  const res = await api.post('/auth/registro', datos);
  return res.data;
};

export const getSectores = async () => {
  const res = await api.get('/auth/sectores');
  return res.data;
};

// Suministros y Consumos
export const getSuministrosByUsuario = async (usuarioId) => {
  const res = await api.get(`/suministros/usuario/${usuarioId}`);
  return res.data;
};

// Reportes e Incidencias
export const getReportesBySuministro = async (suministroId) => {
  const res = await api.get(`/reportes/suministro/${suministroId}`);
  return res.data;
};

export const crearReporte = async (reporteData) => {
  const res = await api.post('/reportes', reporteData);
  return res.data;
};

// Avisos del Sector
export const getAvisosActivos = async () => {
  const res = await api.get('/avisos/activos');
  return res.data;
};

export const registrarConsumoYFactura = async (datos) => {
  const res = await api.post('/consumos/registrar-consumo-factura', datos);
  return res.data;
};

export const getTodosLosSuministros = async () => {
  const res = await api.get('/suministros');
  return res.data;
};

export default api;

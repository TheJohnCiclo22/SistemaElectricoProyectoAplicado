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
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }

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
  if (error.response.status === 403) {
    return 'No tienes permiso para realizar esta acción.';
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
  const res = await api.get('/sectores');
  return res.data;
};

// Solicitudes públicas de nuevo servicio
export const enviarSolicitudSuministro = async (datos) =>
  (await api.post('/solicitudes', datos)).data;

// Administración: solicitudes de suministro
export const getSolicitudesAdmin = async () =>
  (await api.get('/admin/solicitudes')).data;

export const aprobarSolicitudAdmin = async (id) =>
  (await api.post(`/admin/solicitudes/${id}/aprobar`)).data;

export const rechazarSolicitudAdmin = async (id, motivo) =>
  (await api.post(`/admin/solicitudes/${id}/rechazar`, { motivo })).data;

// Administración: expediente completo de usuario
export const getUsuarioDetalleAdmin = async (id) =>
  (await api.get(`/admin/usuarios/${id}`)).data;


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

// ---------- Administración ----------
export const getResumenAdmin = async () => (await api.get('/admin/resumen')).data;

export const getSuministrosAdmin = async () => {
  const res = await api.get('/admin/suministros'); // O '/suministros' según cómo lo tengas en tu C#
  return res.data;
};

export const simularSuministro = async (datos) =>
  (await api.post('/admin/suministros/simular', datos)).data;

export const crearSuministroAdmin = async (datos) =>
  (await api.post('/admin/suministros', datos)).data;


export const registrarConsumoYFactura = async (datos) => {
  const res = await api.post('/admin/suministros/consumo-factura', datos);
  return res.data;
};

export const buscarSectoresMapa = async (query) => {
  const res = await api.get('/sectores/buscar', { params: { q: query } });
  return res.data;
};

export const getFacturaDocumento = async (id) =>
  (await api.get(`/facturas/${id}/documento`)).data;

export const cambiarEstadoSuministroAdmin = async (id, activo, motivo = null) =>
  (await api.patch(`/admin/suministros/${id}/estado`, { activo, motivo })).data;

export const eliminarSuministroAdmin = async (id) =>
  (await api.delete(`/admin/suministros/${id}`)).data;


export const getClientesAdmin = async () => (await api.get('/admin/clientes')).data;

export const getUsuariosAdmin = async () => (await api.get('/admin/usuarios')).data;
export const cambiarRolUsuario = async (id, rol) =>
  (await api.patch(`/admin/usuarios/${id}/rol`, { rol })).data;

export const getAvisosAdmin = async () => (await api.get('/admin/avisos')).data;
export const crearAviso = async (datos) => (await api.post('/admin/avisos', datos)).data;
export const actualizarAviso = async (id, datos) => (await api.put(`/admin/avisos/${id}`, datos)).data;
export const cambiarEstadoAviso = async (id, activo) =>
  (await api.patch(`/admin/avisos/${id}/activo`, { activo })).data;

export const getReportesAdmin = async () => (await api.get('/admin/reportes')).data;
export const cambiarEstadoReporte = async (id, estado, nota) =>
  (await api.patch(`/admin/reportes/${id}/estado`, { estado, nota })).data;


export const pagarFacturaApi = (facturaId, metodo) =>
  api.post('/pagos', { facturaId, metodo }).then((r) => r.data);

export default api;

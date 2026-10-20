import axios from 'axios';

const api = axios.create({
  baseURL: 'https://localhost:7044/api', // Reemplaza por tu puerto local de .NET
  headers: {
    'Content-Type': 'application/json',
  },
});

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

export default api;
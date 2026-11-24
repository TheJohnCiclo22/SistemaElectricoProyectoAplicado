export const moneda = (n) =>
  '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Las marcas de tiempo se guardan en UTC y la API las envía sin la "Z" final
export const fechaUtc = (iso) =>
  new Date(iso.endsWith('Z') ? iso : iso + 'Z').toLocaleDateString('es', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

const ETIQUETAS = {
  Averia: 'Avería',
  SinServicio: 'Sin servicio eléctrico',
  FluctuacionVoltaje: 'Variaciones de voltaje',
  MedidorDañado: 'Problema en el medidor',
  Otro: 'Otro problema',
  EnRevision: 'En revisión',
  EnAtencion: 'En atención',
  Interrupcion: 'Interrupción',
  Facturacion: 'Facturación',
};

export const etiqueta = (clave) => ETIQUETAS[clave] ?? clave;

// Reutiliza las clases de estado que ya existen en dashboard.css
export const claseEstado = (estado) =>
  estado === 'Resuelto' || estado === 'Cerrado' ? 'status-resolved' : 'status-pending';

export const TIPOS_AVISO = ['Informativo', 'Mantenimiento', 'Interrupcion', 'Facturacion'];
export const ROLES = ['Cliente', 'Empleado', 'Administrador'];
export const ESTADOS_REPORTE = ['Recibido', 'EnRevision', 'Asignado', 'EnAtencion', 'Resuelto', 'Cerrado'];

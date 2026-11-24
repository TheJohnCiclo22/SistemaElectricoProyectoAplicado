// Personal = quien trabaja en la compañía (empleado o administrador)
export const esPersonal = (rol) => rol === 'Administrador' || rol === 'Empleado';

// Pantalla a la que se envía a cada persona al iniciar sesión
export const rutaInicio = (rol) => (esPersonal(rol) ? '/admin' : '/inicio');

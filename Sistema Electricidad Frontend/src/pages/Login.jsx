import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getSectores, mensajeDeError } from '../services/api';
import MarcaLumora from '../components/MarcaLumora';
import '../styles/auth.css';
import { rutaInicio } from '../utils/roles';

const CAMPOS_VACIOS = {
  nombreCompleto: '',
  email: '',
  password: '',
  confirmar: '',
  direccion: '',
  sector: '',
};

const destinoPorRol = (usuario) => rutaInicio(usuario.rol);

function validar(modo, c) {
  const errores = {};

  if (!/^\S+@\S+\.\S+$/.test(c.email.trim())) errores.email = 'Escribe un correo válido.';

  if (modo === 'login') {
    if (!c.password) errores.password = 'Escribe tu contraseña.';
    return errores;
  }

  if (c.nombreCompleto.trim().length < 3) errores.nombreCompleto = 'Escribe tu nombre completo.';
  if (c.password.length < 8 || !/[A-Za-z]/.test(c.password) || !/\d/.test(c.password)) {
    errores.password = 'Usa al menos 8 caracteres, con letras y números.';
  }
  if (c.confirmar !== c.password) errores.confirmar = 'Las contraseñas no coinciden.';
  if (c.direccion.trim().length < 5) errores.direccion = 'Escribe la dirección del servicio.';
  if (!c.sector) errores.sector = 'Selecciona tu sector.';

  return errores;
}

function Campo({ id, etiqueta, error, children }) {
  return (
    <div className="auth-campo">
      <label htmlFor={id}>{etiqueta}</label>
      {children}
      {error && (
        <span className="auth-error-campo" id={`${id}-error`}>
          {error}
        </span>
      )}
    </div>
  );
}

export default function Login() {
  const { usuario, iniciarSesion, crearCuenta } = useAuth();
  const navigate = useNavigate();

  const [modo, setModo] = useState('login');
  const [campos, setCampos] = useState(CAMPOS_VACIOS);
  const [errores, setErrores] = useState({});
  const [errorServidor, setErrorServidor] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [sectores, setSectores] = useState([]);

  useEffect(() => {
    if (modo !== 'registro' || sectores.length > 0) return;
    getSectores()
      .then(setSectores)
      .catch((err) => setErrorServidor(mensajeDeError(err, 'No se pudo cargar la lista de sectores.')));
  }, [modo, sectores.length]);

  if (usuario) return <Navigate to={destinoPorRol(usuario)} replace />;

  const cambiar = (campo) => (e) => setCampos({ ...campos, [campo]: e.target.value });

  const props = (campo) => ({
    id: `auth-${campo}`,
    value: campos[campo],
    onChange: cambiar(campo),
    'aria-invalid': Boolean(errores[campo]),
    'aria-describedby': errores[campo] ? `auth-${campo}-error` : undefined,
  });

  const cambiarModo = (nuevo) => {
    setModo(nuevo);
    setErrores({});
    setErrorServidor('');
    setCampos({ ...CAMPOS_VACIOS, email: campos.email });
  };

  async function enviar(e) {
    e.preventDefault();
    const encontrados = validar(modo, campos);
    setErrores(encontrados);
    setErrorServidor('');
    if (Object.keys(encontrados).length > 0) return;

    setEnviando(true);
    try {
      const sesion =
        modo === 'login'
          ? await iniciarSesion(campos.email.trim(), campos.password)
          : await crearCuenta({
              nombreCompleto: campos.nombreCompleto.trim(),
              email: campos.email.trim(),
              password: campos.password,
              direccion: campos.direccion.trim(),
              sector: campos.sector,
            });
      navigate(destinoPorRol(sesion), { replace: true });
    } catch (err) {
      setErrorServidor(mensajeDeError(err));
    } finally {
      setEnviando(false);
    }
  }

  const esLogin = modo === 'login';

  return (
    <div className="auth">
      <aside className="auth-marca">
        <span className="auth-logo">
          <MarcaLumora />
        </span>

        <div>
          <h1>Tu servicio eléctrico, siempre a la vista.</h1>
        </div>

        <svg className="auth-cables" viewBox="0 0 800 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <line x1="400" y1="110" x2="400" y2="420" stroke="rgba(255,255,255,0.18)" strokeWidth="3" />
          <path d="M-20 150 Q190 270 400 150 Q610 270 820 150" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />
          <path d="M-20 205 Q190 325 400 205 Q610 325 820 205" fill="none" stroke="#ffa21a" strokeWidth="2" />
          <path d="M-20 260 Q190 380 400 260 Q610 380 820 260" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
          <circle cx="400" cy="150" r="5" fill="#fff" />
          <circle cx="400" cy="205" r="5" fill="#ffa21a" />
          <circle cx="400" cy="260" r="5" fill="#fff" />
        </svg>
      </aside>

      <main className="auth-formulario">
        <form className="auth-form" onSubmit={enviar} noValidate>
          <h2>{esLogin ? 'Inicia sesión' : 'Crea tu cuenta'}</h2>
          <p className="auth-ayuda">
            {esLogin
              ? 'Entra con el correo y la contraseña de tu cuenta.'
              : 'Registra tu cuenta y el servicio que quieres gestionar.'}
          </p>

          {errorServidor && (
            <p className="auth-error" role="alert">
              {errorServidor}
            </p>
          )}

          {!esLogin && (
            <Campo id="auth-nombreCompleto" etiqueta="Nombre completo" error={errores.nombreCompleto}>
              <input type="text" autoComplete="name" {...props('nombreCompleto')} />
            </Campo>
          )}

          <Campo id="auth-email" etiqueta="Correo electrónico" error={errores.email}>
            <input type="email" autoComplete="email" placeholder="nombre@correo.com" {...props('email')} />
          </Campo>

          <Campo id="auth-password" etiqueta="Contraseña" error={errores.password}>
            <input
              type="password"
              autoComplete={esLogin ? 'current-password' : 'new-password'}
              {...props('password')}
            />
          </Campo>

          {!esLogin && (
            <>
              <Campo id="auth-confirmar" etiqueta="Repite la contraseña" error={errores.confirmar}>
                <input type="password" autoComplete="new-password" {...props('confirmar')} />
              </Campo>

              <Campo id="auth-direccion" etiqueta="Dirección del servicio" error={errores.direccion}>
                <input type="text" autoComplete="street-address" {...props('direccion')} />
              </Campo>

              <Campo id="auth-sector" etiqueta="Sector" error={errores.sector}>
                <select {...props('sector')}>
                  <option value="">Selecciona tu sector</option>
                  {sectores.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </Campo>
            </>
          )}

          <button type="submit" className="auth-boton" disabled={enviando}>
            {enviando ? 'Un momento…' : esLogin ? 'Iniciar sesión' : 'Crear cuenta'}
          </button>

          <p className="auth-cambio">
            {esLogin ? '¿Aún no tienes cuenta? ' : '¿Ya tienes cuenta? '}
            <button
              type="button"
              className="auth-enlace"
              onClick={() => cambiarModo(esLogin ? 'registro' : 'login')}
            >
              {esLogin ? 'Crea una' : 'Inicia sesión'}
            </button>
          </p>

          {import.meta.env.DEV && esLogin && (
            <div className="auth-demo">
              <p>Cuentas de prueba (solo en desarrollo)</p>
              <button
                type="button"
                className="auth-enlace"
                onClick={() => setCampos({ ...campos, email: 'maria.perez@correo.com', password: 'Cliente123!' })}
              >
                Cliente
              </button>
              <button
                type="button"
                className="auth-enlace"
                onClick={() => setCampos({ ...campos, email: 'admin@lumora.com', password: 'Admin123!' })}
              >
                Administrador
              </button>
            </div>
          )}
        </form>
      </main>
    </div>
  );
}

import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { mensajeDeError } from '../services/api';
import MarcaLumora from '../components/MarcaLumora';
import { rutaInicio } from '../utils/roles';
import '../styles/auth.css';

const CAMPOS_VACIOS = {
  email: '',
  password: '',
};

const destinoPorRol = (usuario) => rutaInicio(usuario.rol);

function validar(c) {
  const errores = {};

  if (!/^\S+@\S+\.\S+$/.test(c.email.trim())) {
    errores.email = 'Escribe un correo válido.';
  }

  if (!c.password) {
    errores.password = 'Escribe tu contraseña.';
  }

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
  const { usuario, iniciarSesion } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [campos, setCampos] = useState(CAMPOS_VACIOS);
  const [errores, setErrores] = useState({});
  const [errorServidor, setErrorServidor] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (usuario) return <Navigate to={destinoPorRol(usuario)} replace />;
  if (searchParams.get('modo') === 'registro') return <Navigate to="/solicitar" replace />;

  const cambiar = (campo) => (e) => setCampos({ ...campos, [campo]: e.target.value });

  const props = (campo) => ({
    id: `auth-${campo}`,
    value: campos[campo],
    onChange: cambiar(campo),
    'aria-invalid': Boolean(errores[campo]),
    'aria-describedby': errores[campo] ? `auth-${campo}-error` : undefined,
  });

  async function enviar(e) {
    e.preventDefault();
    const encontrados = validar(campos);
    setErrores(encontrados);
    setErrorServidor('');
    if (Object.keys(encontrados).length > 0) return;

    setEnviando(true);
    try {
      const sesion = await iniciarSesion(campos.email.trim(), campos.password);
      navigate(destinoPorRol(sesion), { replace: true });
    } catch (err) {
      setErrorServidor(mensajeDeError(err));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="auth">
      <aside className="auth-marca">
        <Link to="/" className="auth-logo" style={{ textDecoration: 'none' }}>
          <MarcaLumora />
        </Link>

        <div>
          <h1>Tu servicio eléctrico, siempre a la vista.</h1>
        </div>

        <svg
  className="auth-cables"
  viewBox="0 0 800 420"
  preserveAspectRatio="xMidYMax slice"
  aria-hidden="true"
>
          <line x1="400" y1="110" x2="400" y2="420" stroke="rgba(255,255,255,0.18)" strokeWidth="3" />
          <path d="M-20 150 Q190 270 400 150 Q610 270 820 150" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />
          <path d="M-20 205 Q190 325 400 205 Q610 325 820 205" fill="none" stroke="#ffa21a" strokeWidth="2" />
          <path d="M-20 260 Q190 380 400 260 Q610 380 820 260" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
          <circle cx="400" cy="150" r="5" fill="#fff" />
          <circle cx="400" cy="205" r="5" fill="#ffa21a" />
          <circle cx="400" cy="260" r="5" fill="#fff" />

          <g transform="translate(142, 207) scale(1.8)">
            <path
              d="M-2.5 0 L-1.5 -4.5 M2.5 0 L1.5 -4.5"
              stroke="#cfe0e6"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
            <path d="M6 -7 L18 -12 L15.5 -6 L7 -4.5 Z" fill="#18596a" />
            <path
              d="M-8 -13 C-8 -18.5, -1 -20, 2.5 -16 C6 -13, 9 -10, 8 -6 C6.5 -3, -1 -2.5, -5.5 -5.5 C-9 -8, -9.5 -10.5, -8 -13 Z"
              fill="#e8f1f4"
            />
            <path
              d="M-2 -12 C2 -12.5, 6.5 -9.5, 8.5 -6.5 C4.5 -5.5, 0 -6.5, -2 -12 Z"
              fill="#9ab8c2"
            />
            <path d="M-8.2 -14.8 L-13 -13.6 L-8.2 -12.4 Z" fill="#ffa21a" />
            <circle cx="-5.2" cy="-14.3" r="1" fill="#06262f" />
          </g>
        </svg>
      </aside>

      <main className="auth-formulario">
        <form className="auth-form" onSubmit={enviar} noValidate>
          <h2>Inicia sesión</h2>
          <p className="auth-ayuda">
            Entra con el correo y la contraseña de tu cuenta.
          </p>

          {errorServidor && (
            <p className="auth-error" role="alert">
              {errorServidor}
            </p>
          )}

          <Campo id="auth-email" etiqueta="Correo electrónico" error={errores.email}>
            <input type="email" autoComplete="email" placeholder="nombre@correo.com" {...props('email')} />
          </Campo>

          <Campo id="auth-password" etiqueta="Contraseña" error={errores.password}>
            <input
              type="password"
              autoComplete="current-password"
              {...props('password')}
            />
          </Campo>

          <button type="submit" className="auth-boton" disabled={enviando}>
            {enviando ? 'Un momento…' : 'Iniciar sesión'}
          </button>

          <p className="auth-cambio">
            ¿Aún no tienes contrato?{' '}
            <Link to="/solicitar" className="auth-enlace">
              Solicita tu suministro
            </Link>
          </p>

          {import.meta.env.DEV && (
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
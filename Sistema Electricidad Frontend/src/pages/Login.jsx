import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { mensajeDeError } from '../services/api';
import MarcaLumora from '../components/MarcaLumora';
import SectorAutocomplete from '../components/SectorAutocomplete';
import '../styles/auth.css';
import { rutaInicio } from '../utils/roles';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';

const CAMPOS_VACIOS = {
  nombreCompleto: '',
  email: '',
  password: '',
  confirmar: '',
  direccion: '',
  sector: null,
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
  if (!c.sector?.nombreCompleto) {
    errores.sector = 'Busca tu sector y selecciona una ubicación de la lista.';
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
  const { usuario, iniciarSesion, crearCuenta } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [modo, setModo] = useState(
    searchParams.get('modo') === 'registro' ? 'registro' : 'login'
  );
  const [campos, setCampos] = useState(CAMPOS_VACIOS);
  const [errores, setErrores] = useState({});
  const [errorServidor, setErrorServidor] = useState('');
  const [enviando, setEnviando] = useState(false);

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

          <g transform="translate(142, 207)">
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

              <Campo id="auth-sector" etiqueta="Sector o barrio" error={errores.sector}>
                <SectorAutocomplete
                  id="auth-sector"
                  value={campos.sector}
                  onSelect={(sectorSeleccionado) =>
                    setCampos((prev) => ({ ...prev, sector: sectorSeleccionado }))
                  }
                  aria-invalid={Boolean(errores.sector)}
                  aria-describedby={errores.sector ? 'auth-sector-error' : undefined}
                />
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
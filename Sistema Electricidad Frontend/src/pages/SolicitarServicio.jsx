import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { enviarSolicitudSuministro, mensajeDeError } from '../services/api';
import { rutaInicio } from '../utils/roles';
import MarcaLumora from '../components/MarcaLumora';
import SectorAutocomplete from '../components/SectorAutocomplete';
import '../styles/auth.css';

const FORM_INICIAL = {
  nombreCompleto: '',
  email: '',
  password: '',
  confirmar: '',
  direccion: '',
  sector: null,
};

function validar(c) {
  const errores = {};
  if (c.nombreCompleto.trim().length < 3) errores.nombreCompleto = 'Escribe tu nombre completo.';
  if (!/^\S+@\S+\.\S+$/.test(c.email.trim())) errores.email = 'Escribe un correo electrónico válido.';
  if (c.password.length < 8 || !/[A-Za-z]/.test(c.password) || !/\d/.test(c.password)) {
    errores.password = 'Usa al menos 8 caracteres, con letras y números.';
  }
  if (c.confirmar !== c.password) errores.confirmar = 'Las contraseñas no coinciden.';
  if (c.direccion.trim().length < 5) errores.direccion = 'Escribe la dirección exacta del servicio.';
  if (!c.sector?.nombreCompleto) {
    errores.sector = 'Busca tu sector y selecciona una ubicación de la lista.';
  }
  return errores;
}

export default function SolicitarServicio() {
  const { usuario } = useAuth();
  const [campos, setCampos] = useState(FORM_INICIAL);
  const [errores, setErrores] = useState({});
  const [errorServidor, setErrorServidor] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [confirmacion, setConfirmacion] = useState(null);

  if (usuario) return <Navigate to={rutaInicio(usuario.rol)} replace />;

  const cambiar = (campo) => (e) => setCampos({ ...campos, [campo]: e.target.value });

  async function enviar(e) {
    e.preventDefault();
    const encontrados = validar(campos);
    setErrores(encontrados);
    setErrorServidor('');
    if (Object.keys(encontrados).length > 0) return;

    setEnviando(true);
    try {
      const resp = await enviarSolicitudSuministro({
        nombreCompleto: campos.nombreCompleto.trim(),
        email: campos.email.trim(),
        password: campos.password,
        direccion: campos.direccion.trim(),
        sector: campos.sector,
      });
      setConfirmacion(resp);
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
          <h1>Solicita tu suministro eléctrico en línea.</h1>
          <p>
            Completa tus datos y la ubicación del medidor. Nuestro equipo validará tu solicitud para activar tu contrato.
          </p>
        </div>

        <svg className="auth-cables" viewBox="0 0 800 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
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
        {confirmacion ? (
          <div className="auth-form">
            <h2>Solicitud recibida</h2>
            <p className="auth-ayuda">{confirmacion.mensaje}</p>

            <div style={{ padding: '16px', borderRadius: '10px', background: '#f1f5ff', border: '1px solid #dce6ff', marginBottom: '20px', fontSize: '0.92rem' }}>
              <p style={{ margin: '0 0 6px' }}><strong>Solicitud #{confirmacion.id}</strong></p>
              <p style={{ margin: '0 0 4px' }}>Titular: {confirmacion.nombreCompleto}</p>
              <p style={{ margin: '0 0 4px' }}>Correo: {confirmacion.email}</p>
              <p style={{ margin: 0 }}>Sector: {confirmacion.sector}</p>
            </div>

            <Link to="/acceso" className="auth-boton" style={{ textDecoration: 'none', textAlign: 'center', display: 'block' }}>
              Ir a iniciar sesión
            </Link>
          </div>
        ) : (
          <form className="auth-form" onSubmit={enviar} noValidate>
            <h2>Solicitar suministro</h2>
            <p className="auth-ayuda">
              Cuando un agente apruebe tu solicitud podrás entrar con este correo y contraseña.
            </p>

            {errorServidor && (
              <p className="auth-error" role="alert">
                {errorServidor}
              </p>
            )}

            <div className="auth-campo">
              <label htmlFor="sol-nombre">Nombre completo</label>
              <input id="sol-nombre" type="text" value={campos.nombreCompleto} onChange={cambiar('nombreCompleto')} />
              {errores.nombreCompleto && <span className="auth-error-campo">{errores.nombreCompleto}</span>}
            </div>

            <div className="auth-campo">
              <label htmlFor="sol-email">Correo electrónico</label>
              <input id="sol-email" type="email" placeholder="nombre@correo.com" value={campos.email} onChange={cambiar('email')} />
              {errores.email && <span className="auth-error-campo">{errores.email}</span>}
            </div>

            <div className="auth-campo">
              <label htmlFor="sol-password">Contraseña para tu futura cuenta</label>
              <input id="sol-password" type="password" value={campos.password} onChange={cambiar('password')} />
              {errores.password && <span className="auth-error-campo">{errores.password}</span>}
            </div>

            <div className="auth-campo">
              <label htmlFor="sol-confirmar">Repite la contraseña</label>
              <input id="sol-confirmar" type="password" value={campos.confirmar} onChange={cambiar('confirmar')} />
              {errores.confirmar && <span className="auth-error-campo">{errores.confirmar}</span>}
            </div>

            <div className="auth-campo">
              <label htmlFor="sol-direccion">Dirección exacta del servicio</label>
              <input id="sol-direccion" type="text" placeholder="Calle, número de vivienda o referencia" value={campos.direccion} onChange={cambiar('direccion')} />
              {errores.direccion && <span className="auth-error-campo">{errores.direccion}</span>}
            </div>

            <div className="auth-campo">
              <label htmlFor="sol-sector">Sector o barrio</label>
              <SectorAutocomplete
                id="sol-sector"
                value={campos.sector}
                onSelect={(s) => setCampos((prev) => ({ ...prev, sector: s }))}
              />
              {errores.sector && <span className="auth-error-campo">{errores.sector}</span>}
            </div>

            <button type="submit" className="auth-boton" disabled={enviando}>
              {enviando ? 'Enviando solicitud…' : 'Enviar solicitud'}
            </button>

            <p className="auth-cambio">
              ¿Ya tienes cuenta aprobada?{' '}
              <Link to="/acceso" className="auth-enlace">
                Inicia sesión
              </Link>
            </p>
          </form>
        )}
      </main>
    </div>
  );
}
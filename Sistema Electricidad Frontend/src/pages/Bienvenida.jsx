import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAvisosActivos, mensajeDeError } from '../services/api';
import { etiqueta, fechaUtc } from '../utils/formato';
import { rutaInicio } from '../utils/roles';
import MarcaLumora from '../components/MarcaLumora';
import '../styles/Bienvenida.css';

const PASOS = [
  {
    titulo: 'Crea tu cuenta',
    texto: 'Completa el registro con tus datos personales, la dirección del servicio y tu sector.',
  },
  {
    titulo: 'Recibe tu contrato',
    texto: 'El sistema asigna automáticamente tu número de contrato y activa tu acceso al portal.',
  },
  {
    titulo: 'Gestiona tu suministro',
    texto: 'Consulta tu consumo mensual, descarga o paga facturas y reporta averías en línea.',
  },
];

export default function Bienvenida() {
  const { usuario } = useAuth();
  const [avisos, setAvisos] = useState(null);
  const [error, setError] = useState('');
  const [sector, setSector] = useState('');

  useEffect(() => {
    if (usuario) return undefined;
    let activo = true;

    getAvisosActivos()
      .then((datos) => {
        if (activo) setAvisos(Array.isArray(datos) ? datos : []);
      })
      .catch((err) => {
        if (activo) setError(mensajeDeError(err, 'No se pudieron cargar los avisos.'));
      });

    return () => {
      activo = false;
    };
  }, [usuario]);

  const sectores = useMemo(
    () => [...new Set((avisos ?? []).map((a) => a.sectorAfectado).filter(Boolean))].sort(),
    [avisos]
  );

  const visibles = useMemo(() => {
    const lista = (avisos ?? []).filter((a) => !sector || a.sectorAfectado === sector);
    return [...lista].sort((a, b) => new Date(b.fechaPublicacion) - new Date(a.fechaPublicacion));
  }, [avisos, sector]);

  if (usuario) return <Navigate to={rutaInicio(usuario.rol)} replace />;

  return (
    <div className="bv">
      <header className="bv-barra">
        <div className="bv-barra-interior">
          <Link to="/" className="bv-marca">
            <MarcaLumora />
          </Link>
          <nav className="bv-barra-acciones" aria-label="Acceso">
            <Link to="/acceso" className="bv-enlace">
              Iniciar sesión
            </Link>
            <Link to="/acceso?modo=registro" className="bv-boton bv-boton--claro">
              Crear cuenta
            </Link>
          </nav>
        </div>
      </header>

      <section className="bv-hero">
        <div className="bv-hero-interior">
          <div className="bv-hero-texto">
            <span className="bv-badge">Portal de atención y suministro eléctrico</span>
            <h1>Tu servicio eléctrico, siempre a la vista.</h1>
            <p>
              Consulta los avisos operativos de tu sector. Si ya tienes contrato, entra para revisar tu
              consumo, descargar tus facturas o reportar una avería.
            </p>
            <div className="bv-hero-acciones">
              <Link to="/acceso" className="bv-boton bv-boton--ambar">
                Iniciar sesión
              </Link>
              <Link to="/acceso?modo=registro" className="bv-boton bv-boton--contorno">
                Registrar nuevo servicio
              </Link>
            </div>
          </div>
        </div>

        <svg
          className="bv-cables"
          viewBox="0 0 1440 460"
          preserveAspectRatio="xMaxYMax slice"
          aria-hidden="true"
        >
          {/* Poste y crucetas a la derecha */}
          <line x1="1120" y1="82" x2="1120" y2="460" stroke="rgba(255,255,255,0.22)" strokeWidth="3.5" />
          <line x1="1102" y1="145" x2="1138" y2="145" stroke="rgba(255,255,255,0.28)" strokeWidth="2.5" />
          <line x1="1102" y1="187" x2="1138" y2="187" stroke="rgba(255,255,255,0.28)" strokeWidth="2.5" />
          <line x1="1102" y1="229" x2="1138" y2="229" stroke="rgba(255,255,255,0.28)" strokeWidth="2.5" />

          {/* Tendido superior (pasa por debajo de los botones a la izquierda) */}
          <path
            d="M-40 385 Q700 440 1120 145 Q1300 225 1480 145"
            fill="none"
            stroke="rgba(255,255,255,0.34)"
            strokeWidth="1.6"
          />
          {/* Línea principal ámbar */}
          <path
            d="M-40 427 Q700 482 1120 187 Q1300 267 1480 187"
            fill="none"
            stroke="#ffa21a"
            strokeWidth="2.3"
          />
          {/* Tendido inferior */}
          <path
            d="M-40 469 Q700 524 1120 229 Q1300 309 1480 229"
            fill="none"
            stroke="rgba(255,255,255,0.2)"
            strokeWidth="1.6"
          />

          {/* Aisladores en el poste */}
          <circle cx="1120" cy="145" r="9" fill="rgba(255,255,255,0.12)" />
          <circle cx="1120" cy="145" r="4.5" fill="#fff" />

          <circle cx="1120" cy="187" r="11" fill="rgba(255,162,26,0.22)" />
          <circle cx="1120" cy="187" r="5" fill="#ffa21a" />

          <circle cx="1120" cy="229" r="9" fill="rgba(255,255,255,0.12)" />
          <circle cx="1120" cy="229" r="4.5" fill="#fff" />

          {/* Pajarito posado exactamente en (888, 249) sobre el cable superior */}
          <g transform="translate(940, 249)">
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
      </section>

      <main className="bv-contenido">
        <section className="bv-avisos" aria-labelledby="bv-titulo-avisos">
          <div className="bv-avisos-cabecera">
            <div>
              <h2 id="bv-titulo-avisos">Avisos del servicio</h2>
              <p>Cortes programados, mantenimientos y novedades de facturación.</p>
            </div>

            {sectores.length > 1 && (
              <label className="bv-filtro">
                <span>Filtrar por sector</span>
                <select value={sector} onChange={(e) => setSector(e.target.value)}>
                  <option value="">Todos los sectores</option>
                  {sectores.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>

          {error && (
            <p className="bv-mensaje bv-mensaje--error" role="alert">
              {error}
            </p>
          )}

          {!avisos && !error && <p className="bv-mensaje">Cargando avisos…</p>}

          {avisos && visibles.length === 0 && (
            <p className="bv-mensaje">
              No hay avisos activos {sector ? 'para este sector' : 'por ahora'}. Cuando haya cortes o
              mantenimientos programados, aparecerán aquí.
            </p>
          )}

          {visibles.length > 0 && (
            <ul className="bv-lista">
              {visibles.map((a) => (
                <li key={a.id} className={`bv-aviso bv-aviso--${String(a.tipo ?? '').toLowerCase()}`}>
                  <div className="bv-aviso-meta">
                    <span className="bv-aviso-tipo">{etiqueta(a.tipo)}</span>
                    {a.sectorAfectado && <span className="bv-aviso-sector">{a.sectorAfectado}</span>}
                    {a.fechaPublicacion && <span>{fechaUtc(a.fechaPublicacion)}</span>}
                  </div>
                  <h3>{a.titulo}</h3>
                  <p>{a.mensaje}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="bv-pasos" aria-labelledby="bv-titulo-pasos">
          <h2 id="bv-titulo-pasos">Cómo empezar</h2>
          <p className="bv-pasos-sub">Activa tu cuenta en menos de dos minutos.</p>
          <ol>
            {PASOS.map((p, i) => (
              <li key={p.titulo}>
                <span className="bv-paso-numero" aria-hidden="true">
                  {i + 1}
                </span>
                <div>
                  <h3>{p.titulo}</h3>
                  <p>{p.texto}</p>
                </div>
              </li>
            ))}
          </ol>
          <Link to="/acceso?modo=registro" className="bv-boton bv-boton--oscuro">
            Crear mi cuenta ahora
          </Link>
        </aside>
      </main>

      <footer className="bv-pie">
        Portal académico de demostración · Los datos de consumo y facturación son de prueba y los pagos son
        simulados.
      </footer>
    </div>
  );
}
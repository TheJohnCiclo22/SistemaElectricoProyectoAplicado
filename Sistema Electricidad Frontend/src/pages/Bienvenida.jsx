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
    titulo: 'Envías tu solicitud',
    texto: 'Completa el formulario con tus datos, la dirección del servicio y tu sector.',
  },
  {
    titulo: 'Nuestro personal la revisa',
    texto: 'Un empleado de Lumora valida la información y aprueba o rechaza la solicitud.',
  },
  {
    titulo: 'Recibes tu acceso',
    texto: 'Al aprobarla se crean tu cuenta y tu contrato, y ya puedes consultar facturas y reportar averías.',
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

  // Quien ya inició sesión va directo a su área
  if (usuario) return <Navigate to={rutaInicio(usuario.rol)} replace />;

  return (
    <div className="bv">
      <header className="bv-barra">
        <div className="bv-barra-interior">
          <span className="bv-marca">
            <MarcaLumora />
          </span>
          <nav className="bv-barra-acciones" aria-label="Acceso">
            <Link to="/acceso" className="bv-enlace">
              Iniciar sesión
            </Link>
            <Link to="/solicitar" className="bv-boton bv-boton--claro">
              Solicitar servicio
            </Link>
          </nav>
        </div>
      </header>

      <section className="bv-hero">
        <div className="bv-hero-interior">
          <h1>Tu servicio eléctrico, siempre a la vista.</h1>
          <p>
            Consulta los avisos de tu sector. Si ya eres cliente, entra para ver tus facturas y tu consumo, o
            para reportar una avería.
          </p>
          <div className="bv-hero-acciones">
            <Link to="/acceso" className="bv-boton bv-boton--ambar">
              Iniciar sesión
            </Link>
            <Link to="/solicitar" className="bv-boton bv-boton--contorno">
              Quiero un servicio nuevo
            </Link>
          </div>
        </div>

        <svg className="bv-cables" viewBox="0 0 1200 160" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 40 Q300 130 600 40 T1200 40" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
          <path d="M0 80 Q300 170 600 80 T1200 80" fill="none" stroke="#ffa21a" strokeWidth="2" />
          <path d="M0 120 Q300 210 600 120 T1200 120" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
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
                <span>Sector</span>
                <select value={sector} onChange={(e) => setSector(e.target.value)}>
                  <option value="">Todos</option>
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
                    {a.sectorAfectado && <span>{a.sectorAfectado}</span>}
                    {a.fechaPublicacion && <span>{fechaUtc(a.fechaPublicacion)}</span>}
                  </div>
                  <h3>{a.titulo}</h3>
                  <p>{a.mensaje}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="bv-pasos" aria-labelledby="bv-titulo-pasos">
          <h2 id="bv-titulo-pasos">Cómo conseguir tu servicio</h2>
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
          <Link to="/solicitar" className="bv-boton bv-boton--oscuro">
            Enviar solicitud
          </Link>
        </section>
      </main>

      <footer className="bv-pie">
        Portal académico de demostración. Los datos de consumo y facturación son de prueba y los pagos son
        simulados.
      </footer>
    </div>
  );
}

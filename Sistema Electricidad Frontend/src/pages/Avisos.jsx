import { useEffect, useMemo, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { getAvisosActivos, mensajeDeError } from '../services/api';
import { TIPOS_AVISO, etiqueta, fechaUtc } from '../utils/formato';
import './Avisos.css';

const DESCRIPCION_TIPOS = [
  {
    tipo: 'Interrupcion',
    titulo: 'Interrupción imprevista',
    texto: 'Fallas repentinas en la red eléctrica que ya están siendo atendidas por brigadas.',
  },
  {
    tipo: 'Mantenimiento',
    titulo: 'Mantenimiento programado',
    texto: 'Cortes preventivos con horario estimado para mejoras o reparaciones de red.',
  },
  {
    tipo: 'Facturacion',
    titulo: 'Facturación y pagos',
    texto: 'Fechas de corte, ajustes tarifarios o novedades sobre el ciclo de cobro.',
  },
  {
    tipo: 'Informativo',
    titulo: 'Comunicado general',
    texto: 'Avisos institucionales, canales de atención y recomendaciones de ahorro.',
  },
];

export default function Avisos() {
  const { suministro } = useOutletContext() ?? {};
  const [avisos, setAvisos] = useState(null);
  const [error, setError] = useState('');
  const [soloMiSector, setSoloMiSector] = useState(false);
  const [tipoFiltro, setTipoFiltro] = useState('');

  useEffect(() => {
    let activo = true;
    getAvisosActivos()
      .then((datos) => {
        if (activo) setAvisos(Array.isArray(datos) ? datos : []);
      })
      .catch((err) => {
        if (activo) setError(mensajeDeError(err, 'No se pudieron cargar los avisos operativos.'));
      });

    return () => {
      activo = false;
    };
  }, []);

  const sectorActual = suministro?.sector ?? '';

  const avisosMiSector = useMemo(() => {
    if (!avisos) return [];
    if (!sectorActual) return avisos;
    return avisos.filter(
      (a) => a.sectorAfectado === sectorActual || a.sectorAfectado === 'General'
    );
  }, [avisos, sectorActual]);

  const cortesYMantenimientos = useMemo(
    () =>
      (avisos ?? []).filter(
        (a) => a.tipo === 'Interrupcion' || a.tipo === 'Mantenimiento'
      ).length,
    [avisos]
  );

  const visibles = useMemo(() => {
    const base = soloMiSector ? avisosMiSector : (avisos ?? []);
    return base
      .filter((a) => !tipoFiltro || a.tipo === tipoFiltro)
      .sort((a, b) => new Date(b.fechaPublicacion) - new Date(a.fechaPublicacion));
  }, [avisos, avisosMiSector, soloMiSector, tipoFiltro]);

  return (
    <div className="avisos-page">
      <header className="avisos-header">
        <div>
          <span className="section-eyebrow">Información de la red · Lumora</span>
          <h1>Avisos operativos</h1>
          <p>Cortes programados, interrupciones y comunicados vigentes de la compañía.</p>
        </div>

        <Link to="/reportes" className="avisos-report-link">
          Reportar una avería →
        </Link>
      </header>

      {/* Tarjetas resumen superiores */}
      <section className="avisos-resumen" aria-label="Resumen de avisos">
        <article className="avisos-kpi">
          <span className="avisos-kpi-label">
            {sectorActual ? `Relevantes para ${sectorActual}` : 'Avisos vigentes'}
          </span>
          <strong>{avisos ? avisosMiSector.length : '—'}</strong>
          <span className="avisos-kpi-detail">Incluye avisos de tu sector y generales</span>
        </article>

        <article className="avisos-kpi">
          <span className="avisos-kpi-label">Cortes y mantenimientos</span>
          <strong>{avisos ? cortesYMantenimientos : '—'}</strong>
          <span className="avisos-kpi-detail">Afectaciones técnicas en curso o programadas</span>
        </article>

        <article className="avisos-kpi">
          <span className="avisos-kpi-label">Total de comunicados</span>
          <strong>{avisos ? avisos.length : '—'}</strong>
          <span className="avisos-kpi-detail">Publicaciones activas en toda la red</span>
        </article>
      </section>

      {/* Contenido en 2 columnas */}
      <div className="avisos-layout">
        <section className="panel avisos-feed">
          <div className="avisos-toolbar">
            <div className="avisos-scope-tabs" role="group" aria-label="Alcance de avisos">
              <button
                type="button"
                className={`avisos-tab${!soloMiSector ? ' is-active' : ''}`}
                onClick={() => setSoloMiSector(false)}
              >
                Todos ({avisos?.length ?? 0})
              </button>
              {sectorActual && (
                <button
                  type="button"
                  className={`avisos-tab${soloMiSector ? ' is-active' : ''}`}
                  onClick={() => setSoloMiSector(true)}
                >
                  Mi sector y generales ({avisosMiSector.length})
                </button>
              )}
            </div>

            <div className="avisos-type-pills" role="group" aria-label="Filtrar por tipo">
              <button
                type="button"
                className={`avisos-pill${tipoFiltro === '' ? ' is-active' : ''}`}
                onClick={() => setTipoFiltro('')}
              >
                Todos los tipos
              </button>
              {TIPOS_AVISO.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`avisos-pill${tipoFiltro === t ? ' is-active' : ''}`}
                  onClick={() => setTipoFiltro(t)}
                >
                  {etiqueta(t)}
                </button>
              ))}
            </div>
          </div>

          {error && <p className="app-error">{error}</p>}

          {!avisos && !error && (
            <div className="avisos-estado-vacio">
              <span className="loading-spinner" />
              <p>Consultando comunicados de la red...</p>
            </div>
          )}

          {avisos && visibles.length === 0 && (
            <div className="avisos-estado-vacio">
              <span className="notice-empty-icon" aria-hidden="true">✓</span>
              <div>
                <strong>Sin avisos con este filtro</strong>
                <p>
                  No hay comunicados activos para la combinación seleccionada. Prueba mostrando todos
                  los sectores o tipos.
                </p>
              </div>
            </div>
          )}

          {visibles.length > 0 && (
            <div className="avisos-cards">
              {visibles.map((a) => {
                const tipoSlug = String(a.tipo ?? 'informativo').toLowerCase();
                const afectaMiSector =
                  sectorActual &&
                  (a.sectorAfectado === sectorActual || a.sectorAfectado === 'General');

                return (
                  <article key={a.id} className={`aviso-card aviso-card--${tipoSlug}`}>
                    <div className="aviso-card-top">
                      <div className="aviso-card-badges">
                        <span className={`aviso-badge aviso-badge--${tipoSlug}`}>
                          {etiqueta(a.tipo)}
                        </span>
                        <span className="aviso-sector-tag">{a.sectorAfectado}</span>
                        {afectaMiSector && (
                          <span className="aviso-tu-zona">Aplica a tu contrato</span>
                        )}
                      </div>
                      <time className="aviso-fecha">{fechaUtc(a.fechaPublicacion)}</time>
                    </div>

                    <h3>{a.titulo}</h3>
                    <p>{a.mensaje}</p>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Barra lateral contextual */}
        <aside className="avisos-sidebar">
          {suministro && (
            <section className="panel avisos-side-card">
              <p className="section-eyebrow">Contrato activo</p>
              <h2>{suministro.numeroContrato}</h2>
              <p className="avisos-side-dir">{suministro.direccion}</p>
              <div className="avisos-side-meta">
                <span>Sector asignado</span>
                <strong>{suministro.sector}</strong>
              </div>
              <p className="avisos-side-nota">
                ¿Tienes un corte o falla eléctrica que no aparece en esta lista? Regístralo para que
                nuestro equipo técnico lo revise.
              </p>
              <Link to="/reportes" className="primary-button avisos-side-btn">
                Ir a reportes de avería
              </Link>
            </section>
          )}

          <section className="panel avisos-side-card">
            <p className="section-eyebrow">Guía rápida</p>
            <h2>Tipos de aviso</h2>
            <ul className="avisos-guia-lista">
              {DESCRIPCION_TIPOS.map((item) => (
                <li key={item.tipo}>
                  <span className={`avisos-guia-dot avisos-guia-dot--${item.tipo.toLowerCase()}`} />
                  <div>
                    <strong>{item.titulo}</strong>
                    <p>{item.texto}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
import { useState, useEffect } from 'react';
import { getAvisosActivos } from '../services/api';

export default function AvisosPanel() {
  const [avisos, setAvisos] = useState([]);

  useEffect(() => {
    getAvisosActivos()
      .then(setAvisos)
      .catch((err) =>
        console.error('Error al cargar avisos:', err)
      );
  }, []);

  return (
    <section className="panel notices-panel">
      <div className="panel-heading">
        <div>
          <p className="section-eyebrow">Información de la red</p>
          <h2>Avisos operativos</h2>
        </div>

        <span className="notice-indicator" title="Estado de avisos" />
      </div>

      <p className="panel-description notices-intro">
        Información y notificaciones publicadas por la compañía.
      </p>

      {avisos.length === 0 ? (
        <div className="notice-empty">
          <span className="notice-empty-icon" aria-hidden="true">
            ✓
          </span>
          <p>No hay avisos activos disponibles.</p>
        </div>
      ) : (
        <div className="notice-list">
          {avisos.map((av) => (
            <article className="notice-item" key={av.id}>
              <div className="notice-item-header">
                <h3>{av.titulo}</h3>

                {av.sectorAfectado && (
                  <span className="notice-sector">
                    {av.sectorAfectado}
                  </span>
                )}
              </div>

              <p>{av.mensaje}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
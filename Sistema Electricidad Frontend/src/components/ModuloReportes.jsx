import { useState, useEffect } from 'react';
import {
  getReportesBySuministro,
  crearReporte,
  mensajeDeError,
} from '../services/api';
import { claseEstado, etiqueta } from '../utils/formato';

const MINIMO_CARACTERES = 10;

export default function ModuloReportes({ suministroId }) {
  const [reportes, setReportes] = useState([]);
  const [tipo, setTipo] = useState('Averia');
  const [descripcion, setDescripcion] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');

  const cargarReportes = () => {
    if (!suministroId) return;

    getReportesBySuministro(suministroId)
      .then(setReportes)
      .catch((err) => setError(mensajeDeError(err, 'No se pudieron cargar tus reportes.')));
  };

  useEffect(() => {
    cargarReportes();
  }, [suministroId]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setExito('');

    if (descripcion.trim().length < MINIMO_CARACTERES) {
      setError(`Describe el problema con al menos ${MINIMO_CARACTERES} caracteres.`);
      return;
    }

    setEnviando(true);

    try {
      // El estado y la fecha los asigna el servidor
      await crearReporte({
        suministroId,
        tipo,
        descripcion: descripcion.trim(),
      });

      setDescripcion('');
      setExito('Reporte enviado. Ya aparece en tu lista de incidencias.');
      cargarReportes();
    } catch (err) {
      setError(mensajeDeError(err, 'No se pudo enviar el reporte.'));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="reports-section">
      <form className="panel report-form" onSubmit={handleSubmit}>
        <div className="panel-heading">
          <div>
            <p className="section-eyebrow">Atención al cliente</p>
            <h2>Reportar una incidencia</h2>
            <p className="panel-description">
              Informa de problemas relacionados con tu suministro.
            </p>
          </div>

          <span className="report-heading-icon" aria-hidden="true">
            !
          </span>
        </div>

        {error && <p className="admin-error" role="alert">{error}</p>}
        {exito && <p className="admin-ok" role="status">{exito}</p>}

        <div className="form-field">
          <label htmlFor="report-type">Tipo de incidencia</label>

          <select
            id="report-type"
            value={tipo}
            onChange={(e) => setTipo(e.target.value)}
            className="form-control"
          >
            <option value="Averia">Avería / Sin luz</option>
            <option value="FluctuacionVoltaje">
              Fluctuación de voltaje
            </option>
            <option value="MedidorDañado">
              Problema en el medidor
            </option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="report-description">
            Descripción del problema
          </label>

          <textarea
            id="report-description"
            rows={4}
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            placeholder="Describe lo ocurrido, la ubicación y cualquier detalle relevante..."
            className="form-control form-textarea"
            maxLength={1000}
          />
          <span className="field-hint">
            Mínimo {MINIMO_CARACTERES} caracteres. Proporciona información suficiente para facilitar la revisión.
          </span>
        </div>

        <button
          type="submit"
          disabled={enviando || !descripcion.trim()}
          className="primary-button report-submit"
        >
          {enviando ? 'Enviando reporte...' : 'Enviar reporte'}
          {!enviando && <span aria-hidden="true">→</span>}
        </button>
      </form>

      <section className="panel report-history">
        <div className="panel-heading">
          <div>
            <p className="section-eyebrow">Seguimiento</p>
            <h2>Mis incidencias</h2>
          </div>

          <span className="count-badge">{reportes.length}</span>
        </div>

        {reportes.length === 0 ? (
          <p className="empty-message">
            No hay incidencias registradas para este suministro.
          </p>
        ) : (
          <div className="report-list">
            {reportes.map((rep) => (
              <article className="report-item" key={rep.id}>
                <div className="report-item-header">
                  <h3>{etiqueta(rep.tipo)}</h3>

                  <span className={`status-badge ${claseEstado(rep.estado)}`}>
                    {etiqueta(rep.estado)}
                  </span>
                </div>

                <p className="report-description">
                  {rep.descripcion}
                </p>

                {rep.notaSeguimiento && (
                  <div className="follow-up-note">
                    <strong>Nota de seguimiento</strong>
                    <p>{rep.notaSeguimiento}</p>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

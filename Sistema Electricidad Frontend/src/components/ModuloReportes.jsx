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
  const [imagen, setImagen] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');

  const handleImagenChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('La imagen debe pesar menos de 5 MB.');
      return;
    }
    setImagen(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const limpiarImagen = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImagen(null);
    setPreviewUrl('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('suministroId', suministroId);
    formData.append('tipo', tipo);
    formData.append('descripcion', descripcion);
    if (imagen) formData.append('imagen', imagen);

    // Si usas fetch: no pongas cabecera Content-Type manualmente
    // Si usas axios: api.post('/reportes', formData)
    await crearReporte(formData);
    limpiarImagen();
  };




  const cargarReportes = () => {
    if (!suministroId) return;

    getReportesBySuministro(suministroId)
      .then(setReportes)
      .catch((err) => setError(mensajeDeError(err, 'No se pudieron cargar tus reportes.')));
  };

  useEffect(() => {
    cargarReportes();
  }, [suministroId]);

  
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

                {rep.imagenUrl && (
              <a
                href={`${import.meta.env.VITE_API_ORIGIN ?? 'http://localhost:5000'}${rep.imagenUrl}`}
                target="_blank"
                rel="noreferrer"
                className="report-image-link"
              >
                <img src={`${import.meta.env.VITE_API_ORIGIN ?? 'http://localhost:5000'}${rep.imagenUrl}`} alt="Evidencia adjunta" />
              </a>
            )}

              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

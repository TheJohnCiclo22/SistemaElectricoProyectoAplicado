import { Link, useOutletContext } from 'react-router-dom';
import ModuloReportes from '../components/ModuloReportes';
import SinSuministros from '../components/SinSuministros';
import './Reportes.css';

export default function Reportes() {
  const { suministro } = useOutletContext();

  if (!suministro) return <SinSuministros />;

  return (
    <div className="reportes-page">
      <header className="reportes-header">
        <div>
          <span className="section-eyebrow">Soporte técnico · Lumora</span>
          <h1>Reportes e incidencias</h1>
          <p>Notifica averías en tu suministro y consulta el seguimiento de nuestro equipo.</p>
        </div>

        <Link to="/avisos" className="reportes-avisos-link">
          Ver avisos del sector →
        </Link>
      </header>

      <div className="reportes-contexto-bar">
        <div>
          <span className="reportes-contexto-label">Contrato seleccionado</span>
          <strong>{suministro.numeroContrato}</strong>
        </div>
        <div>
          <span className="reportes-contexto-label">Dirección del servicio</span>
          <strong>{suministro.direccion}</strong>
        </div>
        <div>
          <span className="reportes-contexto-label">Sector</span>
          <span className="reportes-sector-pill">{suministro.sector}</span>
        </div>
      </div>

      <ModuloReportes suministroId={suministro.id} />
    </div>
  );
}
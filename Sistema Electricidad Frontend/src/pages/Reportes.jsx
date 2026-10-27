import { useOutletContext } from 'react-router-dom';
import ModuloReportes from '../components/ModuloReportes';
import SinSuministros from '../components/SinSuministros';
import './Reportes.css';

export default function Reportes() {
  const { suministro } = useOutletContext();

  if (!suministro) return <SinSuministros />;

  return (
    <>
      <header className="page-header">
        <h1>Reportes</h1>
        <p>Informa de un problema con tu servicio y sigue el estado de tus reportes.</p>
      </header>

      <ModuloReportes suministroId={suministro.id} />
    </>
  );
}

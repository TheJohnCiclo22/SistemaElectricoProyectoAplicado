import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSuministrosByUsuario } from '../services/api';
import ConsumoChart from '../components/ConsumoChart';
import ModuloReportes from '../components/ModuloReportes';
import AvisosPanel from '../components/AvisosPanel';

export default function Home() {
  const [suministros, setSuministros] = useState([]);
  const [suministroSeleccionado, setSuministroSeleccionado] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Simulando usuario María Pérez (ID = 2)
    getSuministrosByUsuario(2)
      .then((data) => {
        setSuministros(data);
        if (data.length > 0) setSuministroSeleccionado(data[0]);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error al cargar suministros:', err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F6F9] flex items-center justify-center font-mono text-xs text-slate-500">
        CARGANDO TELEMETRÍA DE RED...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-[#0F172A] p-4 md:p-8 font-sans">
      {/* Barra de Navegación Interna */}
      <header className="mb-8 border-b border-slate-200 pb-4 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <span className="font-mono text-xs text-amber-600 tracking-wider uppercase">
            Sistema Lumora // Portal de Cliente
          </span>
          <h1 className="text-2xl font-bold tracking-tight mt-1">Panel de Control Operativo</h1>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/facturas')}
            className="bg-white hover:bg-slate-50 border border-slate-200 font-mono text-xs px-3.5 py-2 rounded transition-colors"
          >
            Ver Historial de Facturas →
          </button>

          {suministros.length > 0 && (
            <select
              value={suministroSeleccionado?.id}
              onChange={(e) =>
                setSuministroSeleccionado(
                  suministros.find((s) => s.id === parseInt(e.target.value))
                )
              }
              className="bg-white border border-slate-200 font-mono text-xs px-3 py-2 rounded focus:outline-none"
            >
              {suministros.map((s) => (
                <option key={s.id} value={s.id}>
                  Contrato: {s.numeroContrato}
                </option>
              ))}
            </select>
          )}
        </div>
      </header>

      {/* Contenido Dinámico */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {suministroSeleccionado && (
            <>
              <div className="bg-white border border-slate-200 p-6 rounded-md flex justify-between items-start">
                <div>
                  <span className="font-mono text-xs text-sky-600 font-semibold uppercase">
                    Ubicación del Servicio
                  </span>
                  <h2 className="text-lg font-semibold mt-1">{suministroSeleccionado.direccion}</h2>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">
                    Sector: {suministroSeleccionado.sector}
                  </p>
                </div>
                <span className="font-mono text-xs bg-slate-100 border border-slate-200 px-2.5 py-1 rounded">
                  {suministroSeleccionado.numeroContrato}
                </span>
              </div>

              <ConsumoChart consumos={suministroSeleccionado.consumos} />
              <ModuloReportes suministroId={suministroSeleccionado.id} />
            </>
          )}
        </div>

        <div className="space-y-6">
          <AvisosPanel />
        </div>
      </div>
    </div>
  );
}
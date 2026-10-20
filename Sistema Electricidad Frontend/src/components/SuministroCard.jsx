import React, { useState, useEffect } from 'react';
import { getSuministrosByUsuario } from '../services/api';

export default function DashboardSuministros() {
  const [suministros, setSuministros] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulando ID de usuario autenticado (ej: María Pérez ID = 2)
    getSuministrosByUsuario(2)
      .then(data => {
        setSuministros(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error al cargar suministros:", err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="p-8 font-mono text-slate-500">Cargando telemetría de red...</div>;

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-[#0F172A] p-8 font-sans">
      <header className="mb-8 border-b border-slate-200 pb-4 flex justify-between items-end">
        <div>
          <span className="font-mono text-xs text-amber-600 tracking-wider uppercase">Portal de Cliente // Lumora</span>
          <h1 className="text-2xl font-bold tracking-tight mt-1">Gestión de Suministros Eléctricos</h1>
        </div>
        <div className="font-mono text-sm bg-white px-3 py-1.5 border border-slate-200 rounded">
          Estado del Sistema: <span className="text-emerald-600 font-semibold">Operativo</span>
        </div>
      </header>

      <main className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {suministros.map(sum => (
          <div key={sum.id} className="bg-white border border-slate-200 rounded-md p-6 shadow-xs">
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="font-mono text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200">
                  {sum.numeroContrato}
                </span>
                <h2 className="text-lg font-semibold mt-2">{sum.direccion}</h2>
              </div>
              <span className="font-mono text-xs text-sky-600 bg-sky-50 px-2 py-1 rounded">
                {sum.sector}
              </span>
            </div>

            <div className="border-t border-slate-100 pt-4 mt-4">
              <h3 className="text-xs font-mono text-slate-400 uppercase tracking-wider mb-2">Últimas Facturas Asociadas</h3>
              {sum.facturas && sum.facturas.length > 0 ? (
                <div className="space-y-2">
                  {sum.facturas.slice(0, 2).map(fac => (
                    <div key={fac.id} className="flex justify-between items-center text-sm bg-slate-50 p-2.5 rounded border border-slate-100">
                      <span className="font-mono">{fac.numeroFactura}</span>
                      <span className="font-mono font-semibold">${fac.monto.toFixed(2)}</span>
                      <span className={`text-xs px-2 py-0.5 rounded font-medium ${
                        fac.estado === 'Pagada' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {fac.estado}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-400">No hay facturas recientes registradas.</p>
              )}
            </div>
          </div>
        ))}
      </main>
    </div>
  );
}
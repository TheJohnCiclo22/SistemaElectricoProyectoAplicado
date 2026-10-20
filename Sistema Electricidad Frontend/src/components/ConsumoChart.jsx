import React from 'react';

export default function ConsumoChart({ consumos = [] }) {
  if (!consumos.length) {
    return <p className="text-xs font-mono text-slate-400">Sin datos de lectura registrados.</p>;
  }

  // Obtener el consumo máximo para escalar la altura relativa de las barras
  const maxKwh = Math.max(...consumos.map((c) => c.kilovatiosHora), 1);

  return (
    <div className="bg-slate-50 border border-slate-200 p-4 rounded-md">
      <div className="flex justify-between items-center mb-4">
        <h4 className="text-xs font-mono text-slate-500 uppercase tracking-wider">
          Telemetría // Historial de Consumo (kWh)
        </h4>
        <span className="text-xs font-mono text-slate-400">12 Meses</span>
      </div>

      <div className="h-32 flex items-end gap-1.5 pt-4 border-b border-slate-200 pb-1">
        {consumos.map((c, i) => {
          const alturaPct = (c.kilovatiosHora / maxKwh) * 100;
          return (
            <div key={i} className="flex-1 flex flex-col items-center group relative">
              {/* Tooltip al pasar el mouse */}
              <div className="absolute -top-8 hidden group-hover:flex bg-slate-800 text-white font-mono text-[10px] px-1.5 py-0.5 rounded z-10 whitespace-nowrap shadow-sm">
                {c.kilovatiosHora} kWh (${c.costoEstimado})
              </div>

              {/* Barra */}
              <div
                style={{ height: `${alturaPct}%` }}
                className="w-full bg-amber-500/80 group-hover:bg-amber-500 transition-all rounded-t-xs"
              />
            </div>
          );
        })}
      </div>

      <div className="flex justify-between mt-2 font-mono text-[10px] text-slate-400">
        <span>Mes {consumos[0]?.mes}</span>
        <span>Mes {consumos[consumos.length - 1]?.mes}</span>
      </div>
    </div>
  );
}
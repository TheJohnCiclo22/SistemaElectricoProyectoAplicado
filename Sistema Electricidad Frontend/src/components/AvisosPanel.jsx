import React, { useState, useEffect } from 'react';
import { getAvisosActivos } from '../services/api';

export default function AvisosPanel() {
  const [avisos, setAvisos] = useState([]);

  useEffect(() => {
    getAvisosActivos()
      .then(setAvisos)
      .catch((err) => console.error('Error al cargar avisos:', err));
  }, []);

  return (
    <div className="bg-white border border-slate-200 p-5 rounded-md space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
        <h3 className="text-xs font-mono text-slate-400 uppercase tracking-wider">
          Avisos Operativos // Red
        </h3>
        <span className="flex h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
      </div>

      {avisos.length === 0 ? (
        <p className="text-xs text-slate-400 font-mono">Sin alertas activas en el sector.</p>
      ) : (
        <div className="space-y-3">
          {avisos.map((av) => (
            <div
              key={av.id}
              className="p-3 bg-amber-50/50 border border-amber-200/60 rounded text-xs space-y-1"
            >
              <div className="flex justify-between items-start">
                <span className="font-semibold text-amber-950">{av.titulo}</span>
                <span className="font-mono text-[10px] bg-amber-200/50 text-amber-900 px-1.5 py-0.5 rounded">
                  {av.sectorAfectado}
                </span>
              </div>
              <p className="text-amber-900/80 leading-relaxed">{av.mensaje}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
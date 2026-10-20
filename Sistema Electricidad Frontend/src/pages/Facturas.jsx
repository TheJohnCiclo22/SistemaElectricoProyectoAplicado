import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSuministrosByUsuario } from '../services/api';

export default function Facturas() {
  const [facturas, setFacturas] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Obtenemos las facturas a través de los suministros del usuario
    getSuministrosByUsuario(2)
      .then((suministros) => {
        const todasLasFacturas = suministros.flatMap((s) =>
          s.facturas.map((f) => ({ ...f, numeroContrato: s.numeroContrato, direccion: s.direccion }))
        );
        setFacturas(todasLasFacturas);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error al cargar facturas:', err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-[#0F172A] p-4 md:p-8 font-sans">
      <header className="mb-8 border-b border-slate-200 pb-4 flex justify-between items-end">
        <div>
          <span className="font-mono text-xs text-amber-600 tracking-wider uppercase">
            Módulo Financiero // Lumora
          </span>
          <h1 className="text-2xl font-bold tracking-tight mt-1">Historial de Facturación</h1>
        </div>
        <button
          onClick={() => navigate('/inicio')}
          className="bg-white hover:bg-slate-50 border border-slate-200 font-mono text-xs px-3.5 py-2 rounded transition-colors"
        >
          ← Volver al Panel
        </button>
      </header>

      <main className="bg-white border border-slate-200 rounded-md overflow-hidden shadow-xs">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50">
          <h3 className="text-xs font-mono text-slate-500 uppercase tracking-wider">
            Listado General de Comprobantes
          </h3>
        </div>

        {loading ? (
          <div className="p-8 font-mono text-xs text-slate-400 text-center">Consultando registros...</div>
        ) : facturas.length === 0 ? (
          <div className="p-8 font-mono text-xs text-slate-400 text-center">No hay facturas registradas.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {facturas.map((fac) => (
              <div key={fac.id} className="p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:bg-slate-50/50 transition-colors">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-semibold text-sm">{fac.numeroFactura}</span>
                    <span className={`font-mono text-[10px] px-2 py-0.5 rounded ${
                      fac.estado === 'Pagada' ? 'bg-emerald-100 text-emerald-800' :
                      fac.estado === 'Vencida' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {fac.estado}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-mono mt-1">
                    Contrato: {fac.numeroContrato} — {fac.direccion}
                  </p>
                </div>

                <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end">
                  <div className="text-right">
                    <span className="font-mono text-xs text-slate-400 block">Monto a Pagar</span>
                    <span className="font-mono font-bold text-base">${fac.monto.toFixed(2)}</span>
                  </div>
                  {fac.estado !== 'Pagada' && (
                    <button className="bg-slate-900 hover:bg-slate-800 text-white font-mono text-xs px-3 py-1.5 rounded transition-colors">
                      Pagar Simulado
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
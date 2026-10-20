import React, { useState, useEffect } from 'react';
import { getReportesBySuministro, crearReporte } from '../services/api';

export default function ModuloReportes({ suministroId }) {
  const [reportes, setReportes] = useState([]);
  const [tipo, setTipo] = useState('Averia');
  const [descripcion, setDescripcion] = useState('');
  const [enviando, setEnviando] = useState(false);

  const cargarReportes = () => {
    if (!suministroId) return;
    getReportesBySuministro(suministroId)
      .then(setReportes)
      .catch((err) => console.error('Error al cargar reportes:', err));
  };

  useEffect(() => {
    cargarReportes();
  }, [suministroId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!descripcion.trim()) return;

    setEnviando(true);
    try {
      await crearReporte({
        suministroId,
        tipo,
        descripcion,
        estado: 'EnRevision',
        fechaCreacion: new Date().toISOString(),
      });
      setDescripcion('');
      cargarReportes();
    } catch (err) {
      console.error('Error al enviar reporte:', err);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Formulario de creación */}
      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 p-5 rounded-md">
        <h3 className="text-sm font-semibold mb-3 tracking-tight">Crear Incidencia de Servicio</h3>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-mono text-slate-500 uppercase mb-1">
              Tipo de Evento
            </label>
            <select
              value={tipo}
              onChange={(e) => setTipo(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-xs p-2 rounded font-mono focus:outline-none focus:border-amber-500"
            >
              <option value="Averia">Avería / Sin Luz</option>
              <option value="FluctuacionVoltaje">Fluctuación de Voltaje</option>
              <option value="MedidorDañado">Problema en Medidor</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-500 uppercase mb-1">
              Descripción del Problema
            </label>
            <textarea
              rows={3}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Detalla lo ocurrido en la zona..."
              className="w-full bg-slate-50 border border-slate-200 text-xs p-2.5 rounded font-sans focus:outline-none focus:border-amber-500"
            />
          </div>

          <button
            type="submit"
            disabled={enviando || !descripcion.trim()}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-mono text-xs py-2 px-4 rounded transition-colors disabled:opacity-50"
          >
            {enviando ? 'REGISTRANDO...' : 'TRANSMITIR REPORTE'}
          </button>
        </div>
      </form>

      {/* Historial de reportes */}
      <div className="bg-white border border-slate-200 p-5 rounded-md">
        <h3 className="text-xs font-mono text-slate-400 uppercase tracking-wider mb-4">
          Historial de Incidencias Registradas
        </h3>

        {reportes.length === 0 ? (
          <p className="text-xs text-slate-400 font-mono">No hay tickets registrados.</p>
        ) : (
          <div className="space-y-3">
            {reportes.map((rep) => (
              <div key={rep.id} className="border-l-2 border-slate-300 pl-3 py-1 space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-mono font-semibold">{rep.tipo}</span>
                  <span
                    className={`font-mono text-[10px] px-1.5 py-0.5 rounded ${
                      rep.estado === 'Resuelto'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {rep.estado}
                  </span>
                </div>
                <p className="text-xs text-slate-600">{rep.descripcion}</p>
                {rep.notaSeguimiento && (
                  <p className="text-[11px] font-mono text-sky-700 bg-sky-50 p-1.5 rounded border border-sky-100 mt-1">
                    Nota: {rep.notaSeguimiento}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getTodosLosSuministros, registrarConsumoYFactura } from '../../services/api';

export default function AdminInicio() {
  const { usuario } = useAuth();

  const [suministros, setSuministros] = useState([]);
  const [suministroId, setSuministroId] = useState('');
  const [anio, setAnio] = useState(new Date().getFullYear());
  const [mes, setMes] = useState(new Date().getMonth() + 1);
  const [kwh, setKwh] = useState('');
  const [loading, setLoading] = useState(false);
  const [cargandoSuministros, setCargandoSuministros] = useState(true);
  const [mensaje, setMensaje] = useState(null);

  // Cargar la lista de suministros al abrir la página del admin
  useEffect(() => {
    getTodosLosSuministros()
      .then((data) => {
        setSuministros(data);
        if (data.length > 0) setSuministroId(data[0].id); // Seleccionar el primero por defecto
      })
      .catch((err) => {
        console.error('Error al cargar suministros:', err);
      })
      .finally(() => {
        setCargandoSuministros(false);
      });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMensaje(null);

    try {
      const resultado = await registrarConsumoYFactura({
        suministroId: Number(suministroId),
        anio: Number(anio),
        mes: Number(mes),
        kilovatiosHora: Number(kwh),
      });

      setMensaje({ tipo: 'success', texto: resultado.mensaje });
      setKwh(''); // Limpiar campo de kilovatios
    } catch (error) {
      setMensaje({ 
        tipo: 'error', 
        texto: error.response?.data?.mensaje || 'Error al registrar el consumo y la factura.' 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <header className="page-header">
        <h1>Panel de administración</h1>
        <p>Sesión iniciada como {usuario.nombreCompleto}.</p>
      </header>

      <section className="panel" style={{ marginBottom: '24px' }}>
        <div className="panel-heading">
          <div>
            <h2>Acceso verificado</h2>
            <p className="panel-description">
              Tu cuenta tiene el rol <strong>{usuario.rol}</strong>. Selecciona un contrato de suministro para simular su consumo mensual y emitir su factura.
            </p>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Registrar consumo y emitir factura</h2>
            <p className="panel-description">
              Elige el contrato destino, introduce los kWh y el sistema calculará el monto y generará la factura automáticamente.
            </p>
          </div>
        </div>

        {mensaje && (
          <div style={{ 
            padding: '12px', 
            marginBottom: '20px', 
            borderRadius: '6px',
            fontSize: '0.9rem',
            background: mensaje.tipo === 'success' ? '#d1e7dd' : '#f8d7da',
            color: mensaje.tipo === 'success' ? '#0f5132' : '#842029'
          }}>
            {mensaje.texto}
          </div>
        )}

        {cargandoSuministros ? (
          <p>Cargando contratos de suministro...</p>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '600px' }}>
            
            {/* SELECTOR DE CONTRATO / SUMINISTRO */}
            <div>
              <label style={{ display: 'block', fontWeight: '500', marginBottom: '6px', fontSize: '0.9rem' }}>
                Seleccionar Contrato y Suministro:
              </label>
              <select 
                value={suministroId} 
                onChange={(e) => setSuministroId(e.target.value)} 
                required
                style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.95rem', background: '#fff' }}
              >
                {suministros.map((sum) => (
                  <option key={sum.id} value={sum.id}>
                    {sum.numeroContrato} - {sum.direccion} ({sum.sector})
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontWeight: '500', marginBottom: '6px', fontSize: '0.9rem' }}>
                  Año:
                </label>
                <input 
                  type="number" 
                  value={anio} 
                  onChange={(e) => setAnio(e.target.value)} 
                  required
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.95rem' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: '500', marginBottom: '6px', fontSize: '0.9rem' }}>
                  Mes (1-12):
                </label>
                <input 
                  type="number" 
                  min="1" max="12" 
                  value={mes} 
                  onChange={(e) => setMes(e.target.value)} 
                  required
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.95rem' }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: '500', marginBottom: '6px', fontSize: '0.9rem' }}>
                Consumo en Kilovatios (kWh):
              </label>
              <input 
                type="number" 
                step="0.01" 
                value={kwh} 
                onChange={(e) => setKwh(e.target.value)} 
                placeholder="Ej: 210.50" 
                required
                style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.95rem' }}
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              style={{ 
                background: '#0f172a', 
                color: '#fff', 
                padding: '12px', 
                border: 'none', 
                borderRadius: '6px', 
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '1rem',
                marginTop: '8px'
              }}
            >
              {loading ? 'Generando...' : 'Registrar Consumo y Emitir Factura'}
            </button>
          </form>
        )}
      </section>
    </>
  );
}
import { useState, useEffect } from 'react';
import { getSuministrosAdmin, registrarConsumoYFactura, mensajeDeError } from "../../services/api";

export default function AdminSimulacion() {
  const [suministros, setSuministros] = useState([]);
  const [suministroId, setSuministroId] = useState('');
  const [anio, setAnio] = useState(new Date().getFullYear());
  const [mes, setMes] = useState(new Date().getMonth() + 1);
  const [kwh, setKwh] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState({ texto: '', tipo: '' });

  useEffect(() => {
    getSuministrosAdmin()
      .then((datos) => {
        setSuministros(datos);
        if (datos.length > 0) {
          setSuministroId(datos[0].id);
        }
      })
      .catch((err) => {
        setMensaje({ texto: mensajeDeError(err, 'No se pudieron cargar los contratos.'), tipo: 'error' });
      });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMensaje({ texto: '', tipo: '' });

    try {
      await registrarConsumoYFactura({
        suministroId: Number(suministroId),
        anio: Number(anio),
        mes: Number(mes),
        kilovatiosHora: Number(kwh)
      });

      setMensaje({ texto: '¡Consumo simulado y factura emitida exitosamente!', tipo: 'exito' });
      setKwh('');
    } catch (err) {
      setMensaje({ texto: mensajeDeError(err, 'Error al registrar el consumo.'), tipo: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-container" style={{ maxWidth: '700px', margin: '0 auto', padding: '20px' }}>
      <section className="panel">
        <div className="panel-heading" style={{ marginBottom: '20px' }}>
          <div>
            <p className="section-eyebrow">Panel de Control</p>
            <h2>Simular Consumo Mensual y Emitir Factura</h2>
          </div>
        </div>

        {mensaje.texto && (
          <div style={{
            padding: '12px',
            borderRadius: '6px',
            marginBottom: '16px',
            backgroundColor: mensaje.tipo === 'error' ? '#fee2e2' : '#dcfce7',
            color: mensaje.tipo === 'error' ? '#991b1b' : '#166534',
            fontSize: '0.9rem'
          }}>
            {mensaje.texto}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontWeight: '500', marginBottom: '6px', fontSize: '0.9rem' }}>
              Seleccionar Contrato y Suministro:
            </label>
            <select 
              value={suministroId} 
              onChange={(e) => setSuministroId(e.target.value)} 
              required
              className="app-select"
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            >
              {suministros.map((sum) => (
                <option key={sum.id} value={sum.id}>
                  {sum.numeroContrato} - {sum.nombreCliente} ({sum.sector})
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontWeight: '500', marginBottom: '6px', fontSize: '0.9rem' }}>Año:</label>
              <input 
                type="number" 
                value={anio} 
                onChange={(e) => setAnio(e.target.value)} 
                required 
                style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontWeight: '500', marginBottom: '6px', fontSize: '0.9rem' }}>Mes (1-12):</label>
              <input 
                type="number" 
                min="1" 
                max="12" 
                value={mes} 
                onChange={(e) => setMes(e.target.value)} 
                required 
                style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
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
              placeholder="Ej: 250.50" 
              required 
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            style={{
              backgroundColor: '#0f172a',
              color: '#ffffff',
              padding: '12px',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: '600',
              marginTop: '8px'
            }}
          >
            {loading ? 'Generando consumo y factura...' : 'Registrar Consumo y Emitir Factura'}
          </button>
        </form>
      </section>
    </div>
  );
}
import { useState, useEffect } from 'react';
import { getSuministrosAdmin, registrarConsumoYFactura, mensajeDeError } from '../../services/api';
import { moneda } from '../../utils/formato';

const TARIFA_KWH = 7.5;

export default function AdminSimulacion() {
  const [suministros, setSuministros] = useState([]);
  const [cargandoLista, setCargandoLista] = useState(true);
  const [suministroId, setSuministroId] = useState('');
  const [anio, setAnio] = useState(new Date().getFullYear());
  const [mes, setMes] = useState(new Date().getMonth() + 1);
  const [kwh, setKwh] = useState('');

  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState({ texto: '', tipo: '' });

  useEffect(() => {
    getSuministrosAdmin()
      .then((datos) => {
        const lista = Array.isArray(datos) ? datos : [];
        setSuministros(lista);
        if (lista.length > 0) setSuministroId(String(lista[0].id));
      })
      .catch((err) => {
        setMensaje({ texto: mensajeDeError(err, 'No se pudieron cargar los contratos.'), tipo: 'error' });
      })
      .finally(() => setCargandoLista(false));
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
        kilovatiosHora: Number(kwh),
      });

      setMensaje({ texto: 'Consumo registrado y factura emitida exitosamente.', tipo: 'exito' });
      setKwh('');
    } catch (err) {
      setMensaje({ texto: mensajeDeError(err, 'Error al registrar el consumo.'), tipo: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const kwhNumerico = Number(kwh);
  const costoEstimado = Number.isFinite(kwhNumerico) && kwhNumerico > 0 ? kwhNumerico * TARIFA_KWH : 0;

  return (
    <>
      <header className="admin-header">
        <div>
          <span className="admin-eyebrow">Facturación manual · Lumora</span>
          <h1>Simular consumo y emitir factura</h1>
          <p>Registra una lectura mensual puntual en un contrato y genera su comprobante de pago.</p>
        </div>
      </header>

      <div className="admin-simulacion-wrap">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <p className="section-eyebrow">Lectura de medidor</p>
              <h2>Datos del período a facturar</h2>
            </div>
          </div>

          {mensaje.texto && (
            <p className={mensaje.tipo === 'error' ? 'admin-error' : 'admin-ok'} role="status">
              {mensaje.texto}
            </p>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="sim-suministro">Contrato y suministro</label>
              <select
                id="sim-suministro"
                value={suministroId}
                onChange={(e) => setSuministroId(e.target.value)}
                disabled={cargandoLista || suministros.length === 0}
                required
                className="form-control"
              >
                {suministros.length === 0 && <option value="">No hay suministros registrados</option>}
                {suministros.map((sum) => (
                  <option key={sum.id} value={sum.id}>
                    {sum.numeroContrato} — {sum.nombreCliente} ({sum.sector})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="sim-anio">Año</label>
                <input
                  id="sim-anio"
                  type="number"
                  min="2020"
                  max="2100"
                  value={anio}
                  onChange={(e) => setAnio(e.target.value)}
                  required
                  className="form-control"
                />
              </div>

              <div className="form-field">
                <label htmlFor="sim-mes">Mes (1 - 12)</label>
                <input
                  id="sim-mes"
                  type="number"
                  min="1"
                  max="12"
                  value={mes}
                  onChange={(e) => setMes(e.target.value)}
                  required
                  className="form-control"
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="sim-kwh">Consumo en kilovatios hora (kWh)</label>
              <input
                id="sim-kwh"
                type="number"
                min="0"
                max="5000"
                step="0.01"
                value={kwh}
                onChange={(e) => setKwh(e.target.value)}
                placeholder="Ej. 250.50"
                required
                className="form-control"
              />
              <span className="field-hint">
                Tarifa de referencia: {moneda(TARIFA_KWH)} / kWh
                {costoEstimado > 0 && ` · Monto estimado de la factura: ${moneda(costoEstimado)}`}
              </span>
            </div>

            <button
              type="submit"
              disabled={loading || cargandoLista || suministros.length === 0}
              className="primary-button"
            >
              {loading ? 'Generando consumo y factura…' : 'Registrar consumo y emitir factura'}
            </button>
          </form>
        </section>
      </div>
    </>
  );
}
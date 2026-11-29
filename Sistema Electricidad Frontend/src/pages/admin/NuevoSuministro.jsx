import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  getClientesAdmin,
  simularSuministro,
  crearSuministroAdmin,
  mensajeDeError,
} from '../../services/api';
import SectorAutocomplete from '../../components/SectorAutocomplete';
import '../../styles/NuevoSuministro.css';

const OPCIONES_MESES = [3, 6, 12, 24];
const MES_CORTO = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

const nuevaSemilla = () => Math.floor(Math.random() * 2147483646) + 1;

const dinero = (n) =>
  '$' + Number(n ?? 0).toLocaleString('es-DO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const fechaCorta = (iso) =>
  iso ? new Date(iso).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

export default function NuevoSuministro({ onCreado, onCerrar }) {
  const { esAdmin } = useAuth();
  const [clientes, setClientes] = useState([]);
  const [cargandoClientes, setCargandoClientes] = useState(true);

  const [usuarioId, setUsuarioId] = useState('');
  const [direccion, setDireccion] = useState('');
  const [sector, setSector] = useState(null);

  const [simular, setSimular] = useState(esAdmin);
  const [meses, setMeses] = useState(12);
  const [consumoPromedio, setConsumoPromedio] = useState(250);
  const [incluirVencida, setIncluirVencida] = useState(false);
  const [semilla, setSemilla] = useState(nuevaSemilla);

  const [preview, setPreview] = useState(null);
  const [cargandoVista, setCargandoVista] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');

  useEffect(() => {
    let activo = true;

    getClientesAdmin()
      .then((usuarios) => {
        if (!activo) return;
        const soloClientes = Array.isArray(usuarios) ? usuarios : [];
        setClientes(soloClientes);
        if (soloClientes.length > 0) setUsuarioId(String(soloClientes[0].id));
      })
      .catch((err) => {
        if (activo) setError(mensajeDeError(err, 'No se pudieron cargar los clientes.'));
      })
      .finally(() => {
        if (activo) setCargandoClientes(false);
      });

    return () => {
      activo = false;
    };
  }, []);

  const cambiar = (setter) => (valor) => {
    setter(valor);
    setPreview(null);
    setExito('');
  };

  const validarSimulacion = () => {
    const promedio = Number(consumoPromedio);
    if (!Number.isFinite(promedio) || promedio < 30 || promedio > 2000) {
      return 'El consumo promedio debe estar entre 30 y 2000 kWh.';
    }
    return '';
  };

  const parametrosSimulacion = (semillaUsada) => ({
    meses: Number(meses),
    consumoPromedio: Number(consumoPromedio),
    incluirVencida,
    semilla: semillaUsada,
  });

  const generarVista = async (otraVariacion = false) => {
    const problema = validarSimulacion();
    if (problema) {
      setError(problema);
      return;
    }

    const semillaUsada = otraVariacion ? nuevaSemilla() : semilla;
    setSemilla(semillaUsada);
    setCargandoVista(true);
    setError('');
    setExito('');

    try {
      setPreview(await simularSuministro(parametrosSimulacion(semillaUsada)));
    } catch (err) {
      setPreview(null);
      setError(mensajeDeError(err, 'No se pudo generar la vista previa.'));
    } finally {
      setCargandoVista(false);
    }
  };

  const guardar = async (e) => {
    e.preventDefault();
    setError('');
    setExito('');

    const textoDireccion = direccion.trim();
    if (!usuarioId) return setError('Selecciona un cliente.');
    if (textoDireccion.length < 5 || textoDireccion.length > 250) {
      return setError('Escribe la dirección del servicio (entre 5 y 250 caracteres).');
    }
    if (!sector?.nombreCompleto) {
      return setError('Busca el sector y selecciona una ubicación de la lista.');
    }

    if (esAdmin && simular) {
      const problema = validarSimulacion();
      if (problema) return setError(problema);
    }

    setGuardando(true);
    try {
      const creado = await crearSuministroAdmin({
        usuarioId: Number(usuarioId),
        direccion: textoDireccion,
        sector,
        simulacion: esAdmin && simular ? parametrosSimulacion(semilla) : null,
      });

      setExito(`Se creó el contrato ${creado.numeroContrato} para ${creado.nombreCliente}.`);
      setDireccion('');
      setSector(null);
      setPreview(null);
      setSemilla(nuevaSemilla());
      onCreado?.(creado);
    } catch (err) {
      setError(mensajeDeError(err, 'No se pudo crear el suministro.'));
    } finally {
      setGuardando(false);
    }
  };

  const totalKwh = preview ? preview.consumos.reduce((t, c) => t + Number(c.kilovatiosHora), 0) : 0;
  const maximoKwh = preview ? Math.max(...preview.consumos.map((c) => Number(c.kilovatiosHora)), 1) : 1;

  return (
    <section className="nuevo-sum" aria-label="Nuevo suministro">
      <header className="nuevo-sum__cabecera">
        <div>
          <span className="admin-eyebrow">Alta de contrato</span>
          <h2>Nuevo suministro eléctrico</h2>
          <p>El número de contrato se asigna automáticamente al guardar.</p>
        </div>
        <button type="button" className="nuevo-sum__cerrar" onClick={onCerrar} aria-label="Cerrar formulario">
          ×
        </button>
      </header>

      {error && (
        <div className="nuevo-sum__mensaje nuevo-sum__mensaje--error" role="alert">
          {error}
        </div>
      )}
      {exito && (
        <div className="nuevo-sum__mensaje nuevo-sum__mensaje--exito" role="status">
          {exito}
        </div>
      )}

      <form onSubmit={guardar} className="nuevo-sum__form" noValidate>
        <div className="nuevo-sum__grid">
          <div className="nuevo-sum__campo">
            <label htmlFor="nuevo-sum-cliente">Cliente titular</label>
            <select
              id="nuevo-sum-cliente"
              value={usuarioId}
              onChange={(e) => setUsuarioId(e.target.value)}
              disabled={cargandoClientes || clientes.length === 0}
              required
            >
              {clientes.length === 0 && <option value="">Sin clientes disponibles</option>}
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombreCompleto} ({c.email})
                </option>
              ))}
            </select>
          </div>

          <div className="nuevo-sum__campo">
            <label htmlFor="nuevo-sum-direccion">Dirección del servicio</label>
            <input
              id="nuevo-sum-direccion"
              type="text"
              value={direccion}
              onChange={(e) => setDireccion(e.target.value)}
              maxLength={250}
              placeholder="Calle, número y referencia del medidor"
              required
            />
          </div>

          <div className="nuevo-sum__campo nuevo-sum__campo--ancho">
            <label htmlFor="nuevo-sum-sector">Sector o barrio</label>
            <SectorAutocomplete
              id="nuevo-sum-sector"
              value={sector}
              onSelect={(sectorSeleccionado) => setSector(sectorSeleccionado)}
            />
          </div>
        </div>

        {esAdmin && (
          <label className="nuevo-sum__check">
            <input type="checkbox" checked={simular} onChange={(e) => cambiar(setSimular)(e.target.checked)} />
            <span>
              Simular consumo y facturas iniciales
              <small>Genera historial de prueba para que el cliente tenga datos desde el primer día.</small>
            </span>
          </label>
        )}

        {esAdmin && simular && (
          <div className="nuevo-sum__simulacion">
            <div className="nuevo-sum__grid">
              <div className="nuevo-sum__campo">
                <label htmlFor="nuevo-sum-meses">Meses de consumo</label>
                <select id="nuevo-sum-meses" value={meses} onChange={(e) => cambiar(setMeses)(Number(e.target.value))}>
                  {OPCIONES_MESES.map((m) => (
                    <option key={m} value={m}>
                      {m} meses
                    </option>
                  ))}
                </select>
              </div>

              <div className="nuevo-sum__campo">
                <label htmlFor="nuevo-sum-promedio">Consumo promedio (kWh)</label>
                <input
                  id="nuevo-sum-promedio"
                  type="number"
                  min="30"
                  max="2000"
                  step="1"
                  value={consumoPromedio}
                  onChange={(e) => cambiar(setConsumoPromedio)(e.target.value)}
                  required
                />
              </div>
            </div>

            <label className="nuevo-sum__check">
              <input
                type="checkbox"
                checked={incluirVencida}
                onChange={(e) => cambiar(setIncluirVencida)(e.target.checked)}
              />
              <span>
                Incluir una factura vencida
                <small>La del mes anterior queda sin pagar y vencida.</small>
              </span>
            </label>

            <div className="nuevo-sum__acciones-vista">
              <button
                type="button"
                className="nuevo-sum__boton-sec"
                onClick={() => generarVista(false)}
                disabled={cargandoVista}
              >
                {cargandoVista ? 'Generando...' : preview ? 'Actualizar vista previa' : 'Ver vista previa'}
              </button>
              {preview && (
                <button
                  type="button"
                  className="nuevo-sum__boton-sec"
                  onClick={() => generarVista(true)}
                  disabled={cargandoVista}
                >
                  Probar otra variación
                </button>
              )}
              <span className="nuevo-sum__semilla">Semilla {semilla}</span>
            </div>

            {preview && (
              <div className="nuevo-sum__vista" aria-live="polite">
                <dl className="nuevo-sum__resumen">
                  <div>
                    <dt>Contrato</dt>
                    <dd>{preview.numeroContrato}</dd>
                  </div>
                  <div>
                    <dt>Consumo total</dt>
                    <dd>{Math.round(totalKwh).toLocaleString('es-DO')} kWh</dd>
                  </div>
                  <div>
                    <dt>Facturas</dt>
                    <dd>{preview.facturas.length}</dd>
                  </div>
                  <div>
                    <dt>Saldo pendiente</dt>
                    <dd>{dinero(preview.totalPendiente)}</dd>
                  </div>
                </dl>

                <div
                  className="nuevo-sum__barras"
                  role="img"
                  aria-label="Consumo mensual simulado en kilovatios hora"
                >
                  {preview.consumos.map((c) => (
                    <div className="nuevo-sum__barra-col" key={`${c.anio}-${c.mes}`}>
                      <div className="nuevo-sum__barra-area">
                        <div
                          className="nuevo-sum__barra"
                          style={{ height: `${(Number(c.kilovatiosHora) / maximoKwh) * 100}%` }}
                          title={`${c.kilovatiosHora} kWh en ${MES_CORTO[c.mes - 1]} ${c.anio}`}
                        />
                      </div>
                      <span>{MES_CORTO[c.mes - 1]}</span>
                    </div>
                  ))}
                </div>

                <div className="nuevo-sum__tabla-wrap">
                  <table className="nuevo-sum__tabla">
                    <thead>
                      <tr>
                        <th scope="col">Factura</th>
                        <th scope="col">Emisión</th>
                        <th scope="col">Vence</th>
                        <th scope="col" className="nuevo-sum__der">Monto</th>
                        <th scope="col">Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {preview.facturas.map((f) => (
                        <tr key={f.numeroFactura}>
                          <td>{f.numeroFactura}</td>
                          <td>{fechaCorta(f.fechaEmision)}</td>
                          <td>{fechaCorta(f.fechaVencimiento)}</td>
                          <td className="nuevo-sum__der">{dinero(f.monto)}</td>
                          <td>
                            <span className={`nuevo-sum__estado nuevo-sum__estado--${f.estado.toLowerCase()}`}>
                              {f.estado}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <p className="nuevo-sum__nota">
                  Al guardar se crean exactamente estos datos, junto con un pago simulado por cada factura pagada.
                </p>
              </div>
            )}
          </div>
        )}

        <div className="nuevo-sum__pie">
          <button type="button" className="nuevo-sum__boton-sec" onClick={onCerrar}>
            Cancelar
          </button>
          <button
            type="submit"
            className="nuevo-sum__boton"
            disabled={guardando || cargandoClientes || clientes.length === 0}
          >
            {guardando ? 'Guardando...' : 'Crear suministro'}
          </button>
        </div>
      </form>
    </section>
  );
}
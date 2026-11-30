import { useEffect, useState } from 'react';
import { Link, useLocation, useOutletContext, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getFacturaDocumento, mensajeDeError } from '../services/api';
import '../styles/factura-documento.css';

const TARIFA_KWH = 7.5; // Misma tarifa que usa el seeder de datos de prueba
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

const dinero = (n) =>
  '$' +
  Number(n ?? 0).toLocaleString('es-DO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const fechaLarga = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' })
    : 'No disponible';

const periodoDe = (iso) => new Date(iso).toLocaleDateString('es', { month: 'long', year: 'numeric' });

// Barras decorativas generadas a partir de la referencia (no es un código de barras estándar)
function CodigoReferencia({ texto }) {
  let x = 0;
  const barras = [...texto].map((caracter, i) => {
    const valor = caracter.charCodeAt(0);
    const ancho = 1 + (valor % 3);
    const espacio = 1 + ((valor >> 2) % 2);
    const barra = <rect key={i} x={x} y="0" width={ancho} height="40" />;
    x += ancho + espacio + 1;
    return barra;
  });

  return (
    <svg className="fd-codigo" viewBox={`0 0 ${x} 40`} preserveAspectRatio="none" aria-hidden="true">
      {barras}
    </svg>
  );
}

export default function FacturaDetalle() {
  const { id } = useParams();
  const location = useLocation();
  const { usuario } = useAuth();
  const contexto = useOutletContext();
  const esVistaAdmin = location.pathname.startsWith('/admin');

  const [docRemoto, setDocRemoto] = useState(null);
  const [cargando, setCargando] = useState(!contexto?.suministros);
  const [error, setError] = useState('');

  useEffect(() => {
    if (contexto?.suministros) return;
    setCargando(true);
    getFacturaDocumento(id)
      .then(setDocRemoto)
      .catch((err) => setError(mensajeDeError(err)))
      .finally(() => setCargando(false));
  }, [id, contexto?.suministros]);

  if (cargando) {
    return <p style={{ padding: '24px', textAlign: 'center' }}>Cargando documento de factura…</p>;
  }

  let suministro = null;
  let factura = null;
  let nombreTitular = usuario.nombreCompleto;

  if (contexto?.suministros) {
    suministro = contexto.suministros.find((s) => (s.facturas ?? []).some((f) => f.id === Number(id)));
    factura = suministro?.facturas.find((f) => f.id === Number(id));
  } else if (docRemoto) {
    nombreTitular = docRemoto.nombreCliente;
    suministro = {
      numeroContrato: docRemoto.numeroContrato,
      direccion: docRemoto.direccion,
      sector: docRemoto.sector,
      consumos: docRemoto.consumos,
      facturas: docRemoto.facturasContrato,
    };
    factura = docRemoto;
  }

  const rutaVolver = esVistaAdmin && docRemoto?.usuarioId
    ? `/admin/usuarios/${docRemoto.usuarioId}`
    : '/facturas';
  const textoVolver = esVistaAdmin ? '← Volver al expediente del usuario' : '← Volver a mis facturas';

  if (!factura || !suministro) {
    return (
      <section className="empty-state">
        <div className="empty-state-icon">▤</div>
        <h2>No encontramos esta factura</h2>
        <p>{error || 'Puede que no pertenezca a tu cuenta o que ya no exista.'}</p>
        <p>
          <Link to={rutaVolver}>{textoVolver}</Link>
        </p>
      </section>
    );
  }

  const monto = Number(factura.monto);
  const emision = new Date(factura.fechaEmision);
  const anio = emision.getFullYear();
  const mes = emision.getMonth() + 1;

  // Consumo del período e historial de hasta 12 meses que terminan en ese período
  const consumos = suministro.consumos ?? [];
  const historial = consumos
    .filter((c) => c.anio < anio || (c.anio === anio && c.mes <= mes))
    .slice(-12);
  const consumo = historial.find((c) => c.anio === anio && c.mes === mes) ?? null;
  const indice = consumo ? historial.indexOf(consumo) : -1;
  const previo = indice > 0 ? historial[indice - 1] : null;

  const kwh = consumo ? Number(consumo.kilovatiosHora) : null;
  const variacion =
    kwh !== null && previo && Number(previo.kilovatiosHora) > 0
      ? ((kwh - Number(previo.kilovatiosHora)) / Number(previo.kilovatiosHora)) * 100
      : null;
  const promedio = historial.length
    ? historial.reduce((t, c) => t + Number(c.kilovatiosHora), 0) / historial.length
    : null;
  const maximo = Math.max(...historial.map((c) => Number(c.kilovatiosHora)), 1);

  // Desglose: energía consumida y, si el total no coincide, el resto como otros cargos
  const energia = kwh !== null ? Math.min(kwh * TARIFA_KWH, monto) : 0;
  const otros = Math.round((monto - energia) * 100) / 100;

  const anterioresPendientes = (suministro.facturas ?? []).filter(
    (f) => f.id !== factura.id && f.estado !== 'Pagada' && new Date(f.fechaEmision) < emision
  );
  const saldoAnterior = anterioresPendientes.reduce((t, f) => t + Number(f.monto), 0);

  const claseSello = { Pagada: 'pagada', Vencida: 'vencida' }[factura.estado] ?? 'pendiente';

  return (
    <>
      <div className="fd-acciones no-imprimir">
       <Link className="fd-volver" to={rutaVolver}>
        {textoVolver}
       </Link>
        <button type="button" className="primary-button" onClick={() => window.print()}>
          Imprimir o guardar como PDF
        </button>
      </div>

      <article className="fd-documento" aria-label={`Factura ${factura.numeroFactura}`}>
        <header className="fd-cabecera">
          <div className="fd-marca">
            <span className="fd-simbolo" aria-hidden="true">
              L
            </span>
            <div>
              <strong>Lumora</strong>
              <span>Distribución de energía eléctrica</span>
            </div>
          </div>

          <div className="fd-titulo">
            <h1>Factura de energía eléctrica</h1>
            <p>{factura.numeroFactura}</p>
          </div>
        </header>

        <section className="fd-resumen">
          <div className="fd-total">
            <span>Total a pagar</span>
            <strong>{dinero(monto)}</strong>
          </div>

          <dl className="fd-fechas">
            <div>
              <dt>Período facturado</dt>
              <dd className="fd-cap">{periodoDe(factura.fechaEmision)}</dd>
            </div>
            <div>
              <dt>Fecha de emisión</dt>
              <dd>{fechaLarga(factura.fechaEmision)}</dd>
            </div>
            <div>
              <dt>Fecha límite de pago</dt>
              <dd>{fechaLarga(factura.fechaVencimiento)}</dd>
            </div>
          </dl>

          <span className={`fd-sello fd-${claseSello}`}>{factura.estado}</span>
        </section>

        <div className="fd-columnas">
          <section className="fd-seccion">
            <h2>Datos del cliente</h2>
            <dl className="fd-datos">
              <div>
                <dt>Nombre</dt>
                <dd>{nombreTitular}</dd>
              </div>
              <div>
                <dt>Dirección del servicio</dt>
                <dd>{suministro.direccion}</dd>
              </div>
              <div>
                <dt>Sector</dt>
                <dd>{suministro.sector}</dd>
              </div>
            </dl>
          </section>

          <section className="fd-seccion">
            <h2>Datos del contrato</h2>
            <dl className="fd-datos">
              <div>
                <dt>Número de contrato</dt>
                <dd>{suministro.numeroContrato}</dd>
              </div>
              <div>
                <dt>Número de factura</dt>
                <dd>{factura.numeroFactura}</dd>
              </div>
              <div>
                <dt>Estado de la factura</dt>
                <dd>{factura.estado}</dd>
              </div>
            </dl>
          </section>
        </div>

        <section className="fd-seccion fd-ancha">
          <h2>Detalle de la facturación</h2>
          <table className="fd-tabla">
            <thead>
              <tr>
                <th>Concepto</th>
                <th className="der">Cantidad</th>
                <th className="der">Precio unitario</th>
                <th className="der">Importe</th>
              </tr>
            </thead>
            <tbody>
              {kwh !== null && (
                <tr>
                  <td>Energía consumida</td>
                  <td className="der">{kwh.toLocaleString('es-DO')} kWh</td>
                  <td className="der">{dinero(TARIFA_KWH)}</td>
                  <td className="der">{dinero(energia)}</td>
                </tr>
              )}
              {Math.abs(otros) > 0.005 && (
                <tr>
                  <td>{kwh !== null ? 'Otros cargos y ajustes' : 'Cargo por servicio eléctrico'}</td>
                  <td className="der">-</td>
                  <td className="der">-</td>
                  <td className="der">{dinero(otros)}</td>
                </tr>
              )}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={3}>Total de esta factura</td>
                <td className="der">{dinero(monto)}</td>
              </tr>
            </tfoot>
          </table>
        </section>

        {factura.estado !== 'Pagada' && saldoAnterior > 0 && (
          <p className="fd-aviso" role="note">
            Tienes {anterioresPendientes.length}{' '}
            {anterioresPendientes.length === 1 ? 'factura anterior pendiente' : 'facturas anteriores pendientes'}{' '}
            por {dinero(saldoAnterior)}. Ese importe no está incluido en el total de esta factura.
          </p>
        )}

        <section className="fd-seccion fd-ancha">
          <h2>Historial de consumo</h2>

          {historial.length === 0 ? (
            <p className="fd-vacio">No hay lecturas de consumo registradas para este contrato.</p>
          ) : (
            <>
              <div className="fd-historial" role="img" aria-label="Consumo mensual en kWh de los últimos meses">
                {historial.map((c) => {
                  const actual = c === consumo;
                  return (
                    <div className="fd-columna" key={c.id}>
                      <span className={`fd-valor${actual ? ' actual' : ''}`}>{Math.round(c.kilovatiosHora)}</span>
                      <div className="fd-area">
                        <div
                          className={`fd-barra${actual ? ' actual' : ''}`}
                          style={{ height: `${(Number(c.kilovatiosHora) / maximo) * 100}%` }}
                          title={`${c.kilovatiosHora} kWh en ${MESES[c.mes - 1]} ${c.anio}`}
                        />
                      </div>
                      <span className="fd-mes">{MESES[c.mes - 1]}</span>
                    </div>
                  );
                })}
              </div>

              <dl className="fd-hechos">
                <div>
                  <dt>Consumo del período</dt>
                  <dd>{kwh !== null ? `${kwh.toLocaleString('es-DO')} kWh` : 'Sin lectura'}</dd>
                </div>
                <div>
                  <dt>Promedio mensual</dt>
                  <dd>{promedio !== null ? `${Math.round(promedio).toLocaleString('es-DO')} kWh` : '-'}</dd>
                </div>
                <div>
                  <dt>Frente al mes anterior</dt>
                  <dd>
                    {variacion !== null ? `${variacion > 0 ? '+' : ''}${variacion.toFixed(1)} %` : 'Sin datos'}
                  </dd>
                </div>
              </dl>
            </>
          )}
        </section>

        <footer className="fd-pie">
          <div>
            <h2>Cómo pagar</h2>
            <p>
              Paga en línea desde el portal, en la sección Facturas. Indica esta referencia si necesitas
              ayuda con tu pago. ¿Sin servicio? Reporta la avería desde la sección Reportes.
            </p>
          </div>

          <div className="fd-referencia">
            <CodigoReferencia texto={factura.numeroFactura} />
            <span>Referencia de pago</span>
            <strong>{factura.numeroFactura}</strong>
          </div>
        </footer>

        <p className="fd-legal">
          Documento de demostración generado con datos de prueba. No constituye un comprobante fiscal ni
          procesa pagos reales.
        </p>
      </article>
    </>
  );
}

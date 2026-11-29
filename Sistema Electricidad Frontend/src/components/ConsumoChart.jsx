import { useEffect, useState } from 'react';
import './ConsumoChart.css';

const MESES_CORTOS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const MESES_LARGOS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

const moneda = (n) =>
  '$' + Number(n ?? 0).toLocaleString('es-DO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function ConsumoChart({ consumos = [] }) {
  const [seleccionadoIdx, setSeleccionadoIdx] = useState(Math.max(consumos.length - 1, 0));

  useEffect(() => {
    setSeleccionadoIdx(Math.max(consumos.length - 1, 0));
  }, [consumos]);

  if (!consumos.length) {
    return (
      <section className="panel">
        <div className="panel-heading">
          <div>
            <p className="section-eyebrow">Historial energético</p>
            <h2>Consumo eléctrico</h2>
          </div>
          <span className="unit-badge">kWh</span>
        </div>
        <p className="empty-message">Todavía no hay registros de consumo para este contrato.</p>
      </section>
    );
  }

  const maximo = Math.max(...consumos.map((c) => Number(c.kilovatiosHora) || 0), 1);
  const promedio =
    consumos.reduce((acc, c) => acc + (Number(c.kilovatiosHora) || 0), 0) / consumos.length;

  const indiceActivo = Math.min(seleccionadoIdx, consumos.length - 1);
  const activo = consumos[indiceActivo];
  const previo = indiceActivo > 0 ? consumos[indiceActivo - 1] : null;

  const kwhActivo = Number(activo.kilovatiosHora) || 0;
  const kwhPrevio = previo ? Number(previo.kilovatiosHora) || 0 : 0;
  const variacion = kwhPrevio > 0 ? ((kwhActivo - kwhPrevio) / kwhPrevio) * 100 : null;

  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <p className="section-eyebrow">Historial energético</p>
          <h2>Consumo eléctrico</h2>
          <p className="panel-description">
            Haz clic en cualquier mes para inspeccionar su consumo y costo estimado.
          </p>
        </div>
        <span className="unit-badge">kWh</span>
      </div>

      {/* Detalle del mes seleccionado */}
      <div className="chart-detalle-activo" aria-live="polite">
        <div>
          <span className="chart-detalle-label">Período seleccionado</span>
          <strong>
            {MESES_LARGOS[activo.mes - 1]} {activo.anio}
          </strong>
        </div>

        <div>
          <span className="chart-detalle-label">Consumo</span>
          <strong>{kwhActivo.toLocaleString('es-DO', { maximumFractionDigits: 2 })} kWh</strong>
        </div>

        <div>
          <span className="chart-detalle-label">Costo estimado</span>
          <strong>{moneda(activo.costoEstimado)}</strong>
        </div>

        <div>
          <span className="chart-detalle-label">Frente al mes previo</span>
          <strong
            className={
              variacion === null
                ? ''
                : variacion > 0
                  ? 'chart-var-sube'
                  : variacion < 0
                    ? 'chart-var-baja'
                    : ''
            }
          >
            {variacion === null ? '—' : `${variacion > 0 ? '+' : ''}${variacion.toFixed(1)}%`}
          </strong>
        </div>
      </div>

      {/* Barras con mes individual debajo */}
      <div className="chart-area-scroll">
        <div className="consumption-chart-grid" role="list" aria-label="Consumo mensual en kWh">
          {consumos.map((c, idx) => {
            const kwh = Number(c.kilovatiosHora) || 0;
            const altura = Math.max((kwh / maximo) * 100, 3);
            const esActivo = idx === indiceActivo;
            const mostrarAnio = idx === 0 || idx === consumos.length - 1 || c.mes === 1;

            return (
              <button
                key={c.id ?? `${c.anio}-${c.mes}`}
                type="button"
                role="listitem"
                className={`chart-col-btn${esActivo ? ' is-active' : ''}`}
                onClick={() => setSeleccionadoIdx(idx)}
                aria-pressed={esActivo}
                aria-label={`${MESES_LARGOS[c.mes - 1]} ${c.anio}: ${kwh} kWh`}
              >
                <span className="chart-col-valor">{Math.round(kwh)}</span>
                <div className="chart-col-track">
                  <div className="chart-col-bar" style={{ height: `${altura}%` }} />
                </div>
                <span className="chart-col-mes">{MESES_CORTOS[c.mes - 1]}</span>
                <span className="chart-col-anio">{mostrarAnio ? c.anio : '\u00A0'}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="chart-legend chart-legend--spread">
        <span className="chart-legend-item">
          <span className="legend-dot" />
          Consumo mensual (barra resaltada = período seleccionado)
        </span>
        <span>
          Promedio: <strong>{Math.round(promedio).toLocaleString('es-DO')} kWh</strong>
        </span>
      </div>
    </section>
  );
}
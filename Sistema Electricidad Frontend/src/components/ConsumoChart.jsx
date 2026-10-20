export default function ConsumoChart({ consumos = [] }) {
  if (!consumos.length) {
    return (
      <section className="panel consumption-panel">
        <div className="panel-heading">
          <div>
            <p className="section-eyebrow">Historial energético</p>
            <h2>Consumo eléctrico</h2>
          </div>
        </div>

        <p className="empty-message">
          Todavía no hay datos de consumo registrados.
        </p>
      </section>
    );
  }

  const valores = consumos.map(
    (c) => Number(c.kilovatiosHora) || 0
  );
  const maxKwh = Math.max(...valores, 1);

  return (
    <section className="panel consumption-panel">
      <div className="panel-heading">
        <div>
          <p className="section-eyebrow">Historial energético</p>
          <h2>Consumo eléctrico</h2>
          <p className="panel-description">
            Evolución de tu consumo mensual en kWh.
          </p>
        </div>

        <span className="unit-badge">kWh</span>
      </div>

      <div
        className="consumption-chart-bars"
        role="img"
        aria-label="Gráfico de barras del consumo eléctrico por mes"
      >
        {consumos.map((consumo, i) => {
          const valor = valores[i];
          const alturaPct = (valor / maxKwh) * 100;

          return (
            <div className="consumption-bar-column" key={i}>
              <span className="consumption-tooltip">
                {valor} kWh
                {consumo.costoEstimado != null &&
                  ` · $${consumo.costoEstimado}`}
              </span>

              <div
                className="consumption-bar"
                style={{ height: `${alturaPct}%` }}
              />
            </div>
          );
        })}
      </div>

      <div className="chart-axis-labels">
        <span>Mes {consumos[0]?.mes}</span>
        <span>Mes {consumos[consumos.length - 1]?.mes}</span>
      </div>

      <div className="chart-legend">
        <span className="legend-dot" />
        Consumo registrado
      </div>
    </section>
  );
}
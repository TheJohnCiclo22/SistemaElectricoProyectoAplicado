
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { getSuministrosByUsuario } from '../services/api';
import './Facturas.css';

export default function Facturas() {
  const [facturas, setFacturas] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { usuario } = useAuth();

  useEffect(() => {
    getSuministrosByUsuario(usuario.id)
      .then((suministros) => {
        const todasLasFacturas = suministros.flatMap((s) =>
          (s.facturas ?? []).map((f) => ({
            ...f,
            numeroContrato: s.numeroContrato,
            direccion: s.direccion,
          }))
        );

        setFacturas(todasLasFacturas);
      })
      .catch((err) => {
        console.error('Error al cargar facturas:', err);
      })
      .finally(() => {
        setLoading(false);
      });
 }, [usuario.id]);

  const formatearMonto = (monto) =>
    Number(monto ?? 0).toLocaleString('es-DO', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const obtenerEstado = (estado) => {
    if (estado === 'Pagada') return 'factura-estado pagada';
    if (estado === 'Vencida') return 'factura-estado vencida';
    return 'factura-estado pendiente';
  };

  const pagarFactura = (factura) => {
    // Simulación visual: todavía no modifica la factura en el backend.
    alert(
      `Pago simulado de la factura ${factura.numeroFactura}.\n` +
      `Importe: $${formatearMonto(factura.monto)}`
    );
  };

  const pendientes = facturas.filter(
    (f) => f.estado !== 'Pagada' && f.estado !== 'Vencida'
  );

  const vencidas = facturas.filter((f) => f.estado === 'Vencida');

  const totalPendiente = facturas
    .filter((f) => f.estado !== 'Pagada')
    .reduce((total, f) => total + Number(f.monto ?? 0), 0);

  return (
    <div className="facturas-page">
      <header className="facturas-header">
        <div>
          <span className="facturas-eyebrow">
            Módulo financiero / Lumora
          </span>
          <h1>Historial de facturación</h1>
          <p>Consulta tus comprobantes y el estado de tus pagos.</p>
        </div>

        <button
          type="button"
          className="facturas-back-button"
          onClick={() => navigate('/inicio')}
        >
          <span aria-hidden="true">←</span> Volver al panel
        </button>
      </header>

      <section className="facturas-resumen">
        <article className="factura-resumen-card">
          <span className="resumen-label">Total de facturas</span>
          <strong>{facturas.length}</strong>
          <span className="resumen-detail">Comprobantes registrados</span>
        </article>

        <article className="factura-resumen-card">
          <span className="resumen-label">Facturas pendientes</span>
          <strong>{pendientes.length}</strong>
          <span className="resumen-detail">Esperando pago</span>
        </article>

        <article className="factura-resumen-card">
          <span className="resumen-label">Facturas vencidas</span>
          <strong>{vencidas.length}</strong>
          <span className="resumen-detail">Requieren atención</span>
        </article>

        <article className="factura-resumen-card factura-resumen-destacada">
          <span className="resumen-label">Saldo por pagar</span>
          <strong>${formatearMonto(totalPendiente)}</strong>
          <span className="resumen-detail">
            Importe no pagado, incluidas las vencidas
          </span>
        </article>
      </section>

      <main className="facturas-panel">
        <div className="facturas-panel-header">
          <div>
            <h2>Mis facturas</h2>
            <p>Listado de comprobantes asociados a tus contratos.</p>
          </div>

          <span className="facturas-count">
            {facturas.length} registros
          </span>
        </div>

        {loading ? (
          <div className="facturas-mensaje">
            <span className="facturas-spinner" />
            Consultando registros...
          </div>
        ) : facturas.length === 0 ? (
          <div className="facturas-mensaje">
            <span className="facturas-empty-icon">▤</span>
            <h3>No hay facturas registradas</h3>
            <p>
              Cuando existan comprobantes asociados a tus suministros,
              aparecerán en esta sección.
            </p>
          </div>
        ) : (
          <div className="facturas-lista">
            {facturas.map((fac) => (
              <article className="factura-item" key={fac.id}>
                <div className="factura-identificacion">
                  <div className="factura-icono" aria-hidden="true">
                    ▤
                  </div>

                  <div className="factura-info">
                    <div className="factura-titulo-linea">
                      <h3>{fac.numeroFactura}</h3>
                      <span className={obtenerEstado(fac.estado)}>
                        {fac.estado || 'Pendiente'}
                      </span>
                    </div>

                    <p className="factura-contrato">
                      Contrato: {fac.numeroContrato}
                    </p>

                    <p className="factura-direccion">
                      {fac.direccion}
                    </p>
                  </div>
                </div>

                <div className="factura-acciones">
                  <div className="factura-monto">
                    <span>Monto de la factura</span>
                    <strong>${formatearMonto(fac.monto)}</strong>
                  </div>

                  {fac.estado !== 'Pagada' && (
                    <button
                      type="button"
                      className="factura-pagar-button"
                      onClick={() => pagarFactura(fac)}
                    >
                      Pagar factura <span aria-hidden="true">→</span>
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        <footer className="facturas-panel-footer">
          Los pagos de esta versión son demostrativos y no procesan
          transacciones reales.
        </footer>
      </main>
    </div>
  );
}

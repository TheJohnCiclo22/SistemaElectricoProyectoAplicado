import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Facturas.css';
import { getSuministrosByUsuario, pagarFacturaApi } from '../services/api';

export default function Facturas() {
  const [facturas, setFacturas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtroBusqueda, setFiltroBusqueda] = useState('');

  const navigate = useNavigate();
  const { usuario } = useAuth();
  const [pagandoId, setPagandoId] = useState(null);

  useEffect(() => {
    getSuministrosByUsuario(usuario.id)
      .then((suministros) => {
        const todasLasFacturas = suministros.flatMap((s) =>
          (s.facturas ?? []).map((f) => {
            // Extraer y formatear la fecha correctamente
            let fechaFormateada = 'N/D';

            if (f.fechaEmision) {
              const fechaObj = new Date(f.fechaEmision);
              if (!isNaN(fechaObj)) {
                // Formato YYYY-MM-DD
                fechaFormateada = fechaObj.toISOString().split('T')[0];
              }
            } else if (f.numeroFactura) {
              // Respaldo extrayendo de FAC-1002-202609 -> 2026-09-01
              const match = f.numeroFactura.match(/(\d{4})(\d{2})$/);
              if (match) {
                fechaFormateada = `${match[1]}-${match[2]}-01`;
              }
            }

            return {
              ...f,
              numeroContrato: s.numeroContrato,
              direccion: s.direccion,
              fechaEmisionLegible: fechaFormateada,
            };
          })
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

  const pagarFactura = async (factura) => {
    const confirmar = window.confirm(
      `¿Confirmas el pago simulado de la factura ${factura.numeroFactura} ` +
      `por $${formatearMonto(factura.monto)}?`
    );
    if (!confirmar) return;

    try {
      setPagandoId(factura.id);
      await pagarFacturaApi(factura.id, 'Tarjeta (simulado)');
      setFacturas((prev) =>
        prev.map((f) => (f.id === factura.id ? { ...f, estado: 'Pagada' } : f))
      );
    } catch (err) {
      console.error('Error al pagar:', err);
      alert(err.response?.data?.mensaje ?? 'No se pudo procesar el pago.');
    } finally {
      setPagandoId(null);
    }
  };

  const facturasFiltradas = facturas.filter((fac) => {
    if (!filtroBusqueda) return true;
    const textoBusqueda = filtroBusqueda.toLowerCase();
    return (
      fac.numeroFactura.toLowerCase().includes(textoBusqueda) ||
      fac.numeroContrato.toLowerCase().includes(textoBusqueda) ||
      fac.fechaEmisionLegible.includes(textoBusqueda)
    );
  });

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
        <div className="facturas-panel-header" style={{ flexWrap: 'wrap', gap: '15px' }}>
          <div>
            <h2>Mis facturas</h2>
            <p>Listado de comprobantes asociados a tus contratos.</p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <label htmlFor="filtro-facturas" style={{ fontSize: '0.9rem', fontWeight: 500, color: '#555' }}>Buscar:</label>
            <input
              id="filtro-facturas"
              type="text"
              placeholder="Nº factura o fecha (ej. 2026)"
              value={filtroBusqueda}
              onChange={(e) => setFiltroBusqueda(e.target.value)}
              style={{
                padding: '6px 12px',
                borderRadius: '6px',
                border: '1px solid #ccc',
                fontSize: '0.9rem',
                width: '200px'
              }}
            />
            {filtroBusqueda && (
              <button
                type="button"
                onClick={() => setFiltroBusqueda('')}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#888', fontSize: '0.9rem' }}
              >
                Limpiar
              </button>
            )}
          </div>

          <span className="facturas-count">
            {facturasFiltradas.length} de {facturas.length} registros
          </span>
        </div>

        {loading ? (
          <div className="facturas-mensaje">
            <span className="facturas-spinner" />
            Consultando registros...
          </div>
        ) : facturasFiltradas.length === 0 ? (
          <div className="facturas-mensaje">
            <span className="facturas-empty-icon">▤</span>
            <h3>No hay resultados</h3>
            <p>No se encontraron facturas con ese criterio de búsqueda.</p>
          </div>
        ) : (
          <div className="facturas-lista">
            {facturasFiltradas.map((fac) => (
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
                      Contrato: {fac.numeroContrato} | <span style={{ color: '#666' }}>Fecha: {fac.fechaEmisionLegible}</span>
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

                  {fac.estado === 'Pagada' && (
                    <button
                      type="button"
                      className="facturas-back-button"
                      style={{ marginRight: '8px', padding: '8px 12px', fontSize: '0.9rem' }}
                      onClick={() => navigate(`/facturas/${fac.id}`)}
                    >
                      Ver factura
                    </button>
                  )}

                  {fac.estado !== 'Pagada' && (
                    <button
                      type="button"
                      className="factura-pagar-button"
                      disabled={pagandoId === fac.id}
                      onClick={() => pagarFactura(fac)}
                    >
                      {pagandoId === fac.id ? (
                        'Procesando...'
                      ) : (
                        <>
                          Pagar factura <span aria-hidden="true">→</span>
                        </>
                      )}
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

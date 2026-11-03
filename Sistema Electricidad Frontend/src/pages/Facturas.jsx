import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { getSuministrosByUsuario } from '../services/api';
import './Facturas.css';

function Modal({ isOpen, onClose, children }) {
  if (!isOpen) return null;

  return (
    <div 
      className="modal-overlay"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 999999,
      }}
      onClick={onClose}
    >
      <div 
        className="modal-content"
        style={{
          background: '#ffffff',
          padding: '2rem',
          borderRadius: '12px',
          position: 'relative',
          width: '90%',
          maxWidth: '550px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          maxHeight: '90vh',
          overflowY: 'auto'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button 
          type="button"
          className="modal-close"
          style={{
            position: 'absolute',
            top: '12px',
            right: '15px',
            background: 'transparent',
            border: 'none',
            fontSize: '1.5rem',
            cursor: 'pointer',
            color: '#666',
          }}
          onClick={onClose}
        >
          &times;
        </button>
        {children}
      </div>
    </div>
  );
}

export default function Facturas() {
  const [facturas, setFacturas] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [facturaSeleccionada, setFacturaSeleccionada] = useState(null);
  const [filtroBusqueda, setFiltroBusqueda] = useState('');

  const navigate = useNavigate();
  const { usuario } = useAuth();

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

  const pagarFactura = (factura) => {
    alert(
      `Pago simulado de la factura ${factura.numeroFactura}.\n` +
      `Importe: $${formatearMonto(factura.monto)}`
    );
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
            <label style={{ fontSize: '0.9rem', fontWeight: 500, color: '#555' }}>Buscar:</label>
            <input 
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

                    {/* AQUÍ SE MUESTRA LA FECHA EN LA TARJETA */}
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

                  <button
                    type="button"
                    className="facturas-back-button"
                    style={{ marginRight: '8px', padding: '8px 12px', fontSize: '0.9rem' }}
                    onClick={() => setFacturaSeleccionada(fac)}
                  >
                    Ver detalle
                  </button>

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

      {/* MODAL CON DOCUMENTO IMPRIMIBLE */}
      <Modal 
        isOpen={Boolean(facturaSeleccionada)} 
        onClose={() => setFacturaSeleccionada(null)}
      >
        {facturaSeleccionada && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            
            <div style={{ textAlign: 'center', borderBottom: '2px solid #333', paddingBottom: '12px' }}>
              <h2 style={{ margin: '0 0 4px 0', color: '#111' }}>LUMORA - COMPROBANTE DE PAGO</h2>
              <p style={{ margin: '0', fontSize: '0.85rem', color: '#666' }}>Documento oficial de factura de servicio</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.95rem' }}>
              <p><strong>Nº Factura:</strong> {facturaSeleccionada.numeroFactura}</p>
              <p><strong>Estado:</strong> {facturaSeleccionada.estado || 'Pendiente'}</p>
              <p><strong>Contrato:</strong> {facturaSeleccionada.numeroContrato}</p>
              
              {/* AQUÍ SE MUESTRA LA FECHA DENTRO DEL MODAL */}
              <p><strong>Fecha:</strong> {facturaSeleccionada.fechaEmisionLegible}</p>
            </div>

            <div>
              <p style={{ margin: '0 0 4px 0', fontSize: '0.95rem' }}><strong>Dirección del Suministro:</strong></p>
              <p style={{ margin: '0', color: '#444', fontSize: '0.95rem' }}>{facturaSeleccionada.direccion}</p>
            </div>

            <hr style={{ border: '0', borderTop: '1px solid #ddd', margin: '4px 0' }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8f9fa', padding: '12px', borderRadius: '8px' }}>
              <span style={{ fontSize: '1rem', fontWeight: 'bold' }}>Total a pagar:</span>
              <strong style={{ fontSize: '1.25rem', color: '#2c3e50' }}>${formatearMonto(facturaSeleccionada.monto)}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
              <button 
                type="button"
                className="facturas-back-button"
                style={{ padding: '8px 16px', fontSize: '0.9rem' }}
                onClick={() => window.print()}
              >
                🖨️ Imprimir documento
              </button>
              
              <button 
                type="button"
                className="factura-pagar-button"
                style={{ padding: '8px 16px', fontSize: '0.9rem' }}
                onClick={() => setFacturaSeleccionada(null)}
              >
                Cerrar
              </button>
            </div>

          </div>
        )}
      </Modal>
    </div>
  );
}
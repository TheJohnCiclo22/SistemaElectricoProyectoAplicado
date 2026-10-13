import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

function Facturas() {
  const [facturas, setFacturas] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    
    fetch('https://localhost:7044/api/facturas')
      .then(res => res.json())
      .then(data => {
        setFacturas(data);
        setCargando(false);
      })
      .catch(err => {
        console.error("Error al conectar con C#:", err);
        setCargando(false);
      });
  }, []);

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial' }}>
      <nav style={{ display: 'flex', gap: '15px', marginBottom: '30px', borderBottom: '1px solid #ccc', paddingBottom: '10px' }}>
        <Link to="/inicio" style={{ textDecoration: 'none', color: '#333' }}>Inicio</Link>
        <Link to="/facturas" style={{ fontWeight: 'bold', textDecoration: 'none', color: '#007bff' }}>Mis Facturas</Link>
        <Link to="/" style={{ textDecoration: 'none', color: '#d9534f', marginLeft: 'auto' }}>Cerrar Sesión</Link>
      </nav>

      <h2>Gestión y Pago de Facturas</h2>
      <p>Datos obtenidos en tiempo real desde el Backend en C# (.NET Core).</p>

      {cargando ? (
        <p>Cargando facturas del servidor...</p>
      ) : (
        <table border="1" cellPadding="12" style={{ borderCollapse: 'collapse', width: '100%', marginTop: '20px' }}>
          <thead>
            <tr style={{ backgroundColor: '#f2f2f2' }}>
              <th>ID</th>
              <th>Nro. Contrato</th>
              <th>Monto</th>
              <th>Consumo (kWh)</th>
              <th>Estado</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {facturas.map(f => (
              <tr key={f.id}>
                <td>{f.id}</td>
                <td>{f.numeroContrato}</td>
                <td>${f.monto}</td>
                <td>{f.consumoKwh} kWh</td>
                <td>
                  <span style={{ color: f.estaPagada ? 'green' : 'orange', fontWeight: 'bold' }}>
                    {f.estaPagada ? 'Pagada' : 'Pendiente'}
                  </span>
                </td>
                <td>
                  {!f.estaPagada && (
                    <button 
                      onClick={() => alert(`Simulando pago de factura ${f.numeroContrato}`)}
                      style={{ backgroundColor: '#28a745', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer' }}>
                      Pagar
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Facturas;
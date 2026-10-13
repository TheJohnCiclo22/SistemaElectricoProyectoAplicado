import { Link } from 'react-router-dom';

function Home() {
  return (
    <div style={{ padding: '20px', fontFamily: 'Arial' }}>
      <nav style={{ display: 'flex', gap: '15px', marginBottom: '30px', borderBottom: '1px solid #ccc', paddingBottom: '10px' }}>
        <Link to="/inicio" style={{ fontWeight: 'bold', textDecoration: 'none', color: '#007bff' }}>Inicio</Link>
        <Link to="/facturas" style={{ textDecoration: 'none', color: '#333' }}>Mis Facturas</Link>
        <Link to="/" style={{ textDecoration: 'none', color: '#d9534f', marginLeft: 'auto' }}>Cerrar Sesión</Link>
      </nav>

      <h1>Bienvenido al Sistema de Gestión Eléctrica</h1>
      <p>Aquí puedes consultar el estado general de tu suministro y tus consumos recientes.</p>

      <div style={{ display: 'flex', gap: '20px', marginTop: '30px' }}>
        <div style={{ border: '1px solid #ddd', padding: '20px', borderRadius: '8px', flex: 1, background: '#fafafa' }}>
          <h3>Estado del Servicio</h3>
          <p style={{ color: 'green', fontWeight: 'bold' }}>🟢 Normal (Sin reportes en tu zona)</p>
        </div>
        <div style={{ border: '1px solid #ddd', padding: '20px', borderRadius: '8px', flex: 1, background: '#fafafa' }}>
          <h3>Próximo Vencimiento</h3>
          <p>Factura de Octubre: <strong>Pendiente</strong></p>
          <Link to="/facturas">Ver detalles y pagar</Link>
        </div>
      </div>
    </div>
  );
}

export default Home;
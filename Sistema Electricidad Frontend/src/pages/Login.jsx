import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Login.css';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();

    // Inicio de sesión simulado: aún no valida con el backend.
    if (email.trim() && password) {
      navigate('/inicio');
    }
  };

  return (
    <main className="login-page">
      <section className="login-brand">
        <div className="brand-content">
          <a className="brand-logo" href="/" aria-label="Lumora, inicio">
            <span className="brand-icon">ϟ</span>
            <span>Lumora</span>
          </a>

          <div className="brand-message">
            <span className="brand-eyebrow">
              ENERGÍA · CONEXIÓN · CONFIANZA
            </span>

            <h1>Tu energía,<br />bajo control.</h1>

            <p>
              Gestiona tu suministro eléctrico, consulta tu consumo
              y mantente informado desde un solo lugar.
            </p>
          </div>

          <div className="brand-footer">
            <span className="status-dot" />
            Tu espacio de gestión eléctrica
          </div>
        </div>
      </section>

      <section className="login-form-area">
        <div className="login-card">
          <div className="mobile-brand">
            <span className="brand-icon">ϟ</span>
            <span>Lumora</span>
          </div>

          <div className="form-heading">
            <span className="form-eyebrow">PORTAL DE CLIENTES</span>
            <h2>Bienvenido de nuevo</h2>
            <p>Introduce tus datos para acceder a tu cuenta.</p>
          </div>

          <form onSubmit={handleLogin}>
            <div className="login-field">
              <label htmlFor="email">Correo electrónico</label>
              <input
                id="email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nombre@correo.com"
                required
              />
            </div>

            <div className="login-field">
              <label htmlFor="password">Contraseña</label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Introduce tu contraseña"
                required
              />
            </div>

            <button className="login-button" type="submit">
              Acceder a mi cuenta
              <span aria-hidden="true">→</span>
            </button>
          </form>

          <div className="login-security">
            <span className="security-icon">⌑</span>
            <p>Acceso al portal de gestión de tu suministro.</p>
          </div>

          <p className="login-legal">
            Lumora · Portal de gestión eléctrica
          </p>
        </div>
      </section>
    </main>
  );
}

export default Login;
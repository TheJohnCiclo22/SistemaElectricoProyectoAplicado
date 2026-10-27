import { useAuth } from '../../context/AuthContext';

export default function AdminInicio() {
  const { usuario } = useAuth();

  return (
    <>
      <header className="page-header">
        <h1>Panel de administración</h1>
        <p>Sesión iniciada como {usuario.nombreCompleto}.</p>
      </header>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Acceso verificado</h2>
            <p className="panel-description">
              Tu cuenta tiene el rol <strong>{usuario.rol}</strong>. Esta área solo es visible
              para administradores; los clientes son redirigidos a su panel.
            </p>
          </div>
        </div>
        <p className="panel-description">
          Siguiente etapa: publicar avisos, gestionar reportes y administrar usuarios.
        </p>
      </section>
    </>
  );
}

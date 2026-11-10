import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { cambiarRolUsuario, getUsuariosAdmin, mensajeDeError } from '../../services/api';
import { ROLES, fechaUtc } from '../../utils/formato';

export default function AdminUsuarios() {
  const { usuario: yo } = useAuth();
  const [usuarios, setUsuarios] = useState(null);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');

  const cargar = useCallback(
    () => getUsuariosAdmin().then(setUsuarios).catch((err) => setError(mensajeDeError(err))),
    []
  );

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function cambiarRol(u, rol) {
    setError('');
    setExito('');
    if (!window.confirm(`¿Cambiar el rol de ${u.nombreCompleto} a ${rol}?`)) return;

    try {
      await cambiarRolUsuario(u.id, rol);
      setExito('Rol actualizado. Se aplicará la próxima vez que esa persona inicie sesión.');
      await cargar();
    } catch (err) {
      setError(mensajeDeError(err));
    }
  }

  return (
    <>
      <header className="page-header">
        <h1>Usuarios</h1>
        <p>Consulta las cuentas registradas y asigna el rol de administrador a quien corresponda.</p>
      </header>

      {error && <p className="admin-error">{error}</p>}
      {exito && <p className="admin-ok" role="status">{exito}</p>}

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Cuentas registradas</h2>
          </div>
          <span className="count-badge">{usuarios?.length ?? 0}</span>
        </div>

        {!usuarios && !error && <p className="admin-vacio">Cargando usuarios…</p>}

        {usuarios && (
          <div className="admin-tabla-wrap">
            <table className="admin-tabla">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Correo</th>
                  <th>Contratos</th>
                  <th>Alta</th>
                  <th>Rol</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <strong>{u.nombreCompleto}</strong>
                      {u.id === yo.id && <p className="admin-meta">Tu cuenta</p>}
                    </td>
                    <td>{u.email}</td>
                    <td>{u.cantidadSuministros}</td>
                    <td>{fechaUtc(u.fechaCreacion)}</td>
                    <td>
                      <select
                        className="form-control admin-rol"
                        aria-label={`Rol de ${u.nombreCompleto}`}
                        value={u.rol}
                        disabled={u.id === yo.id}
                        onChange={(e) => cambiarRol(u, e.target.value)}
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}

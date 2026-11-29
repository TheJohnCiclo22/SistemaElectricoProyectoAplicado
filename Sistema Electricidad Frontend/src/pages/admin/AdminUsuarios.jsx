import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { cambiarRolUsuario, getUsuariosAdmin, mensajeDeError } from '../../services/api';
import { ROLES, fechaUtc } from '../../utils/formato';

export default function AdminUsuarios() {
  const { usuario: yo } = useAuth();
  const [usuarios, setUsuarios] = useState(null);
  const [busqueda, setBusqueda] = useState('');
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

  const filtrados = useMemo(() => {
    if (!usuarios) return [];
    const q = busqueda.trim().toLowerCase();
    if (!q) return usuarios;
    return usuarios.filter(
      (u) =>
        u.nombreCompleto.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.rol.toLowerCase().includes(q)
    );
  }, [usuarios, busqueda]);

  return (
    <>
      <header className="admin-header">
        <div>
          <span className="admin-eyebrow">Control de acceso · Lumora</span>
          <h1>Usuarios y expedientes</h1>
          <p>Consulta las cuentas registradas, asigna roles o abre el perfil completo de cada usuario.</p>
        </div>
      </header>

      {error && <p className="admin-error">{error}</p>}
      {exito && <p className="admin-ok" role="status">{exito}</p>}

      <section className="panel">
        <div className="panel-heading" style={{ flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h2>Cuentas registradas</h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginLeft: 'auto' }}>
            <input
              type="search"
              className="form-control"
              style={{ width: '250px' }}
              placeholder="Buscar por nombre, correo o rol…"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
            <span className="count-badge">{filtrados.length}</span>
          </div>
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
                  <th>Expediente</th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map((u) => (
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
                    <td>
                      <Link to={`/admin/usuarios/${u.id}`} className="boton-secundario" style={{ textDecoration: 'none' }}>
                        Ver expediente →
                      </Link>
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
import { useEffect, useMemo, useState } from 'react';
import { getSuministrosAdmin, mensajeDeError } from '../../services/api';
import '../../styles/AdminSuministros.css';
import NuevoSuministro from './NuevoSuministro';

export default function AdminSuministros() {
  const [suministros, setSuministros] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mostrarForm, setMostrarForm] = useState(false);
  useEffect(() => {
    let activo = true;

    const cargarSuministros = async () => {
      try {
        const datos = await getSuministrosAdmin();

        if (activo) {
          setSuministros(Array.isArray(datos) ? datos : []);
        }
      } catch (err) {
        if (activo) {
          setError(
            mensajeDeError(err, 'No se pudieron cargar los suministros.')
          );
        }
      } finally {
        if (activo) {
          setLoading(false);
        }
      }
    };

    cargarSuministros();

    return () => {
      activo = false;
    };
  }, []);

  const suministrosFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLocaleLowerCase();

    if (!termino) return suministros;

    return suministros.filter((s) =>
      [
        s.numeroContrato,
        s.nombreCliente,
        s.sector,
        s.direccion,
      ].some((valor) =>
        String(valor ?? '').toLocaleLowerCase().includes(termino)
      )
    );
  }, [suministros, busqueda]);

  return (
    <main className="admin-suministros">
      <header className="admin-suministros__header">
        <div className="admin-suministros__heading">
          <p className="admin-suministros__eyebrow">Control global</p>
          <h1>Gestión de suministros</h1>
          <p className="admin-suministros__description">
            Consulta los contratos, titulares y datos generales de los
            suministros registrados en el sistema.
          </p>
        </div>

        <div className="admin-suministros__total" aria-live="polite">
          <span className="admin-suministros__total-label">Total de contratos</span>
          <strong>{suministros.length}</strong>
        </div>

        <button
          type="button"
          className="admin-suministros__nuevo"
          onClick={() => setMostrarForm((v) => !v)}
        >
          {mostrarForm ? 'Cerrar formulario' : 'Nuevo suministro'}
        </button>
      </header>

      {error && (
        <div className="admin-suministros__alert" role="alert">
          <span className="admin-suministros__alert-icon" aria-hidden="true">!</span>
          <div>
            <strong>No se pudo completar la consulta</strong>
            <p>{error}</p>
          </div>
        </div>
      )}

      {mostrarForm && (
        <NuevoSuministro
          onCerrar={() => setMostrarForm(false)}
          onCreado={(nuevo) => setSuministros((prev) => [nuevo, ...prev])}
        />
      )}
      <section className="admin-suministros__panel" aria-label="Listado de suministros">
        <div className="admin-suministros__toolbar">
          <div>
            <h2>Suministros registrados</h2>
            <p>Busca por contrato, cliente, sector o dirección.</p>
          </div>

          <label className="admin-suministros__search">
            <span className="admin-suministros__search-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <circle cx="10.8" cy="10.8" r="6.8" />
                <path d="m16 16 4.2 4.2" />
              </svg>
            </span>
            <input
              type="search"
              placeholder="Buscar suministros..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              aria-label="Buscar por contrato, cliente, sector o dirección"
            />
            {busqueda && (
              <button
                className="admin-suministros__clear"
                type="button"
                onClick={() => setBusqueda('')}
                aria-label="Limpiar búsqueda"
              >
                ×
              </button>
            )}
          </label>
        </div>

        {loading ? (
          <div className="admin-suministros__state" role="status">
            <span className="admin-suministros__spinner" aria-hidden="true" />
            <strong>Cargando suministros</strong>
            <span>Estamos consultando los contratos registrados.</span>
          </div>
        ) : error ? (
          <div className="admin-suministros__state admin-suministros__state--error">
            <strong>No fue posible mostrar los suministros</strong>
            <span>Comprueba la conexión e inténtalo de nuevo más tarde.</span>
          </div>
        ) : suministrosFiltrados.length === 0 ? (
          <div className="admin-suministros__state">
            <span className="admin-suministros__empty-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5v-9Z" />
                <path d="m4.5 7.8 7.5 4.4 7.5-4.4M12 12.2V21M8 5.3l8 4.5" />
              </svg>
            </span>
            <strong>
              {busqueda ? 'No hay coincidencias' : 'No hay suministros registrados'}
            </strong>
            <span>
              {busqueda
                ? 'Prueba con otro contrato, cliente, sector o dirección.'
                : 'Cuando se registren suministros, aparecerán en este listado.'}
            </span>
          </div>
        ) : (
          <>
            <div className="admin-suministros__table-wrap">
              <table className="admin-suministros__table">
                <thead>
                  <tr>
                    <th scope="col">Contrato</th>
                    <th scope="col">Cliente titular</th>
                    <th scope="col">Sector</th>
                    <th scope="col">Dirección</th>
                    <th scope="col" className="admin-suministros__numeric">Facturas</th>
                    <th scope="col" className="admin-suministros__numeric">Consumos</th>
                  </tr>
                </thead>
                <tbody>
                  {suministrosFiltrados.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <span className="admin-suministros__contract">
                          {s.numeroContrato || '—'}
                        </span>
                      </td>
                      <td>
                        <span className="admin-suministros__client">
                          {s.nombreCliente || 'Sin usuario'}
                        </span>
                      </td>
                      <td>
                        <span className="admin-suministros__sector">
                          {s.sector || 'Sin sector'}
                        </span>
                      </td>
                      <td className="admin-suministros__address">
                        {s.direccion || 'Sin dirección'}
                      </td>
                      <td className="admin-suministros__numeric">
                        <span className="admin-suministros__count admin-suministros__count--invoices">
                          {s.cantidadFacturas ?? 0}
                        </span>
                      </td>
                      <td className="admin-suministros__numeric">
                        <span className="admin-suministros__count admin-suministros__count--usage">
                          {s.cantidadConsumos ?? 0}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <footer className="admin-suministros__footer">
              <span>
                Mostrando <strong>{suministrosFiltrados.length}</strong> de{' '}
                <strong>{suministros.length}</strong> contratos
              </span>
            </footer>
          </>
        )}
      </section>
    </main>
  );
}

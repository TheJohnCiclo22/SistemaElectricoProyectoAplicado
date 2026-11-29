import { useEffect, useRef, useState } from 'react';
import { buscarSectoresMapa, mensajeDeError } from '../services/api';
import './SectorAutocomplete.css';

export default function SectorAutocomplete({
    id = 'sector-buscador',
    value,
    onSelect,
    'aria-invalid': ariaInvalid,
    'aria-describedby': ariaDescribedBy,
}) {
    const [query, setQuery] = useState(value?.nombreCompleto ?? '');
    const [sugerencias, setSugerencias] = useState([]);
    const [abierto, setAbierto] = useState(false);
    const [buscando, setBuscando] = useState(false);
    const [errorBusqueda, setErrorBusqueda] = useState('');
    const contenedorRef = useRef(null);

    useEffect(() => {
        const cerrarAlClicFuera = (e) => {
            if (contenedorRef.current && !contenedorRef.current.contains(e.target)) {
                setAbierto(false);
            }
        };
        document.addEventListener('mousedown', cerrarAlClicFuera);
        return () => document.removeEventListener('mousedown', cerrarAlClicFuera);
    }, []);

    useEffect(() => {
        const texto = query.trim();
        if (texto.length < 3 || value?.nombreCompleto === texto) {
            setSugerencias([]);
            setErrorBusqueda('');
            setAbierto(false);
            return;
        }

        const timer = setTimeout(async () => {
            setBuscando(true);
            setErrorBusqueda('');
            setAbierto(true);
            try {
                const datos = await buscarSectoresMapa(texto);
                setSugerencias(Array.isArray(datos) ? datos : []);
            } catch (err) {
                setSugerencias([]);
                setErrorBusqueda(mensajeDeError(err, 'No se pudo consultar el mapa.'));
            } finally {
                setBuscando(false);
            }
        }, 400);

        return () => clearTimeout(timer);
    }, [query, value]);

    const elegirSector = (sector) => {
        setQuery(sector.nombreCompleto);
        setAbierto(false);
        setErrorBusqueda('');
        onSelect(sector);
    };

    return (
        <div className="sector-autocomplete" ref={contenedorRef}>
            <input
                id={id}
                type="text"
                className="form-control"
                placeholder="Ej. La Altagracia, Cotuí"
                value={query}
                autoComplete="off"
                aria-invalid={ariaInvalid}
                aria-describedby={ariaDescribedBy}
                onChange={(e) => {
                    setQuery(e.target.value);
                    if (value) onSelect(null);
                }}
                onFocus={() => {
                    if (query.trim().length >= 3 && !value) setAbierto(true);
                }}
                required
            />

            <small className={`sector-autocomplete-hint${value ? ' is-ok' : ''}`}>
                {value
                    ? `Ubicación confirmada: ${value.nombreCompleto}`
                    : 'Escribe al menos 3 letras y elige un sector de la lista.'}
            </small>

            {abierto && (
                <div className="sector-dropdown" role="listbox">
                    {buscando && <p className="sector-dropdown-estado">Buscando ubicaciones...</p>}

                    {!buscando && errorBusqueda && (
                        <p className="sector-dropdown-estado is-error">{errorBusqueda}</p>
                    )}

                    {!buscando && !errorBusqueda && sugerencias.length === 0 && (
                        <p className="sector-dropdown-estado">
                            No se encontraron sectores con ese nombre. Prueba añadiendo el municipio (ej. «La Altagracia, Cotuí»).
                        </p>
                    )}

                    {!buscando && !errorBusqueda && (
                        <ul className="sector-dropdown-list">
                            {sugerencias.map((s) => (
                                <li key={s.nombreCompleto}>
                                    <button type="button" onClick={() => elegirSector(s)}>
                                        <strong>{s.nombre}</strong>
                                        <span>{[s.municipio, s.provincia].filter(Boolean).join(', ')}</span>
                                    </button>
                                </li>
                            ))}

                            <li>
                                <button
                                    type="button"
                                    onClick={() =>
                                        elegirSector({
                                            nombre: query.trim(),
                                            municipio: null,
                                            provincia: null,
                                            nombreCompleto: query.trim(),
                                            latitud: null,
                                            longitud: null,
                                        })
                                    }
                                >
                                    <strong>Usar «{query.trim()}»</strong>
                                    <span>Registrar este sector manualmente</span>
                                </button>
                            </li>
                        </ul>
                    )}
                </div>
            )}
        </div>
    );
}

import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { obtenerDonaciones } from "../services/api";
import DonacionCard from "../components/DonacionCard";

export default function Donaciones() {
    const [donaciones, setDonaciones] = useState([]);
    const [busqueda, setBusqueda] = useState("");
    const [categoria, setCategoria] = useState("");
    const [estado, setEstado] = useState("disponible");
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    const [params] = useSearchParams();

    // Obtener categoría desde la URL
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setCategoria(params.get("categoria") || "");
    }, [params]);

    // Cargar publicaciones desde el backend
    async function cargarDonaciones() {
        try {
            setCargando(true);
            setError("");

            const datos = await obtenerDonaciones();

            setDonaciones(datos);
        } catch (err) {
            setError(err.message || "No se pudieron cargar las publicaciones");
        } finally {
            setCargando(false);
        }
    }

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        cargarDonaciones();
    }, []);

    // Filtrar publicaciones
    const filtradas = donaciones.filter((item) => {
        const textoBusqueda = `
            ${item.titulo || ""}
            ${item.descripcion || ""}
            ${item.categoria || ""}
            ${item.ubicacion || ""}
        `.toLowerCase();

        const coincideBusqueda = textoBusqueda.includes(
            busqueda.trim().toLowerCase()
        );

        const coincideCategoria =
            !categoria ||
            item.categoria?.toLowerCase() === categoria.toLowerCase();

        const coincideEstado =
            !estado || item.estado === estado;

        return (
            coincideBusqueda &&
            coincideCategoria &&
            coincideEstado
        );
    });

    return (
        <main className="catalog">

            {/* Encabezado */}
            <div className="catalog-header">
                <span className="eyebrow">
                    AYUDA COMUNITARIA
                </span>

                <h1>Donaciones</h1>

                <p>
                    Descubrí los objetos que otras personas
                    comparten con la comunidad.
                </p>
            </div>

            {/* Buscador y filtros */}
            <div className="filters">

                <input
                    type="search"
                    placeholder="Buscar por nombre, descripción o ubicación..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                />

                {/* Filtro por estado */}
                <select
                    value={estado}
                    onChange={(e) => setEstado(e.target.value)}
                >
                    <option value="">Todos los estados</option>
                    <option value="disponible">Disponibles</option>
                    <option value="reservada">Reservadas</option>
                    <option value="entregada">Entregadas</option>
                </select>

                {/* Filtro por categoría */}
                <select
                    value={categoria}
                    onChange={(e) => setCategoria(e.target.value)}
                >
                    <option value="">Todas las categorías</option>
                    <option value="Ropa y calzado">Ropa y calzado</option>
                    <option value="Libros y útiles">Libros y útiles</option>
                    <option value="Hogar">Hogar</option>
                    <option value="Electrónica">Electrónica</option>
                    <option value="Juguetes">Juguetes</option>
                    <option value="Deportes">Deportes</option>
                    <option value="Higiene y cuidado personal">
                        Higiene y cuidado personal
                    </option>
                </select>

                <button
                    type="button"
                    onClick={() => {
                        setBusqueda("");
                        setCategoria("");
                        setEstado("");
                    }}
                >
                    Limpiar filtros
                </button>

            </div>

            {/* Cargando */}
            {cargando && (
                <p className="loading-message">
                    Cargando publicaciones...
                </p>
            )}

            {/* Error */}
            {error && (
                <div className="error-message">
                    {error}
                    <button
                        type="button"
                        onClick={cargarDonaciones}
                    >
                        Reintentar
                    </button>
                </div>
            )}

            {/* Resultados */}
            {!cargando && !error && (
                <>
                    <p className="results">
                        {filtradas.length} publicaciones encontradas
                    </p>

                    <div className="donation-grid">

                        {filtradas.map((donacion) => (
                            <DonacionCard
                                key={donacion.id}
                                donacion={donacion}
                            />
                        ))}

                    </div>

                    {/* Sin resultados */}
                    {filtradas.length === 0 && (
                        <div className="empty-results">
                            <h3>No encontramos publicaciones</h3>

                            <p>
                                Probá con otra búsqueda o modificá
                                los filtros seleccionados.
                            </p>
                        </div>
                    )}
                </>
            )}

        </main>
    );
}

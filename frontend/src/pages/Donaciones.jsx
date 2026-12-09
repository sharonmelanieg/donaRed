
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { obtenerDonaciones } from "../services/api";
import DonacionCard from "../components/DonacionCard";

export default function Donaciones() {
    const [donaciones, setDonaciones] = useState([]);
    const [busqueda, setBusqueda] = useState("");
    const [categoria, setCategoria] = useState("");
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    const [params] = useSearchParams();

    useEffect(() => {
        setCategoria(params.get("categoria") || "");
    }, [params]);

    useEffect(() => {
        async function cargar() {
            try {
                const datos = await obtenerDonaciones();
                setDonaciones(datos);
            } catch (err) {
                setError(err.message);
            } finally {
                setCargando(false);
            }
        }

        cargar();
    }, []);

    const filtradas = donaciones.filter((item) => {
        const coincideBusqueda =
            `${item.titulo || ""} ${item.descripcion || ""}`
                .toLowerCase()
                .includes(busqueda.toLowerCase());

        const coincideCategoria =
            !categoria ||
            item.categoria?.toLowerCase() ===
            categoria.toLowerCase();

        return coincideBusqueda && coincideCategoria;
    });

    return (
        <main className="catalog">
            <div className="catalog-header">
                <span className="eyebrow">AYUDA COMUNITARIA</span>
                <h1>Donaciones disponibles</h1>
                <p>
                    Descubrí lo que otras personas
                    comparten con la comunidad.
                </p>
            </div>

            <div className="filters">
                <input
                    type="search"
                    placeholder="Buscar donaciones..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                />

                <select
                    value={categoria}
                    onChange={(e) => setCategoria(e.target.value)}
                >
                    <option value="">Todas las categorías</option>
                    <option value="Ropa">Ropa</option>
                    <option value="Educación">Educación</option>
                    <option value="Hogar">Hogar</option>
                    <option value="Alimentos">Alimentos</option>
                </select>
            </div>

            {cargando && <p>Cargando donaciones...</p>}

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            {!cargando && !error && (
                <>
                    <p className="results">
                        {filtradas.length} donaciones encontradas
                    </p>

                    <div className="donation-grid">
                        {filtradas.map((donacion) => (
                            <DonacionCard
                                key={donacion.id}
                                donacion={donacion}
                            />
                        ))}
                    </div>

                    {filtradas.length === 0 && (
                        <p>No encontramos donaciones con esos filtros.</p>
                    )}
                </>
            )}
        </main>
    );
}

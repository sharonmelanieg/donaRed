
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { crearPublicacion } from "../services/api";

export default function Publicar() {
    const navigate = useNavigate();

    const [datos, setDatos] = useState({
        titulo: "",
        categoria: "",
        descripcion: "",
        ubicacion: "",
        imagen: ""
    });

    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");

    function manejarCambio(e) {
        const { name, value } = e.target;

        setDatos({
            ...datos,
            [name]: value
        });
    }

    async function manejarEnvio(e) {
        e.preventDefault();
        setError("");
        setMensaje("");

        if (!localStorage.getItem("token")) {
            setError("Tenés que iniciar sesión para publicar.");
            return;
        }

        try {
            setCargando(true);

            await crearPublicacion(datos);

            setMensaje("¡Tu donación se publicó correctamente!");

            setTimeout(() => {
                navigate("/cuenta");
            }, 1200);

        } catch (err) {
            setError(err.message);
        } finally {
            setCargando(false);
        }
    }

    return (
        <main className="publish-page">
            <section className="publish-card">
                <span className="eyebrow">COMPARTÍ CON LA COMUNIDAD</span>

                <h1>Publicá una donación</h1>

                <p>
                    Ese objeto que ya no necesitás puede ser muy útil para otra persona.
                </p>

                <form onSubmit={manejarEnvio} className="publish-form">

                    <div className="form-group">
                        <label htmlFor="titulo">Título de la donación *</label>
                        <input
                            id="titulo"
                            name="titulo"
                            value={datos.titulo}
                            onChange={manejarCambio}
                            placeholder="Ej. Campera de invierno"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="categoria">Categoría *</label>
                        <select
                            id="categoria"
                            name="categoria"
                            value={datos.categoria}
                            onChange={manejarCambio}
                            required
                        >
                            <option value="">Seleccioná una categoría</option>
                            <option value="Ropa">Ropa</option>
                            <option value="Calzado">Calzado</option>
                            <option value="Hogar">Hogar</option>
                            <option value="Electrónica">Electrónica</option>
                            <option value="Libros">Libros</option>
                            <option value="Juguetes">Juguetes</option>
                            <option value="Muebles">Muebles</option>
                            <option value="Otros">Otros</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label htmlFor="descripcion">Descripción *</label>
                        <textarea
                            id="descripcion"
                            name="descripcion"
                            value={datos.descripcion}
                            onChange={manejarCambio}
                            placeholder="Contanos cómo está el objeto y qué características tiene..."
                            rows="5"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="ubicacion">Ubicación *</label>
                        <input
                            id="ubicacion"
                            name="ubicacion"
                            value={datos.ubicacion}
                            onChange={manejarCambio}
                            placeholder="Ej. Palermo, CABA"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="imagen">Enlace de imagen (opcional)</label>
                        <input
                            id="imagen"
                            name="imagen"
                            type="url"
                            value={datos.imagen}
                            onChange={manejarCambio}
                            placeholder="https://..."
                        />
                        <small>Podés dejarlo vacío si todavía no tenés una imagen.</small>
                    </div>

                    {error && (
                        <p className="error-message">{error}</p>
                    )}

                    {mensaje && (
                        <p className="success-message">{mensaje}</p>
                    )}

                    <button
                        type="submit"
                        className="publish-button"
                        disabled={cargando}
                    >
                        {cargando ? "Publicando..." : "Publicar donación"}
                    </button>

                </form>
            </section>
        </main>
    );
}


import { useEffect, useState } from "react";
import { crearReserva } from "../services/api";

export default function DonacionCard({ donacion }) {
    const [usuario, setUsuario] = useState(null);
    const [reservando, setReservando] = useState(false);
    const [solicitudEnviada, setSolicitudEnviada] = useState(false);
    const [mensaje, setMensaje] = useState("");
    const [error, setError] = useState(false);
    const [imagenError, setImagenError] = useState(false);

    useEffect(() => {
        function cargarUsuario() {
            try {
                const guardado = localStorage.getItem("usuario");
                setUsuario(guardado ? JSON.parse(guardado) : null);
            } catch {
                setUsuario(null);
            }
        }

        cargarUsuario();
        window.addEventListener("sesionActualizada", cargarUsuario);

        return () => {
            window.removeEventListener("sesionActualizada", cargarUsuario);
        };
    }, []);

    const esPropietario =
        usuario?.id &&
        String(usuario.id) === String(donacion.usuario_id);

    const estado = donacion.estado || "disponible";

    const estados = {
        disponible: "Disponible",
        reservada: "Reservada",
        entregada: "Entregada"
    };

    async function manejarReserva() {
        setMensaje("");
        setError(false);

        const token = localStorage.getItem("token");

        if (!token || !usuario?.id) {
            setError(true);
            setMensaje("Iniciá sesión para solicitar esta donación.");
            return;
        }

        if (esPropietario) {
            setError(true);
            setMensaje("No podés reservar tu propia publicación.");
            return;
        }

        try {
            setReservando(true);

            await crearReserva(donacion.id);

            setSolicitudEnviada(true);
            setMensaje("¡Solicitud enviada! El dueño deberá confirmarla.");
        } catch (err) {
            setError(true);
            setMensaje(err.message || "No se pudo realizar la reserva.");
        } finally {
            setReservando(false);
        }
    }

    const puedeReservar =
        estado === "disponible" &&
        !esPropietario &&
        !solicitudEnviada;

    return (
        <article className="donation-card">

            <div className="donation-image">
                {donacion.imagen && !imagenError ? (
                    <img
                        src={donacion.imagen}
                        alt={donacion.titulo || "Imagen de la donación"}
                        loading="lazy"
                        onError={() => setImagenError(true)}
                    />
                ) : (
                    <div className="image-placeholder">
                        <span>♥</span>
                        <small>Imagen no disponible</small>
                    </div>
                )}

                <span className={`available-tag status-${estado}`}>
                    {estados[estado] || estado}
                </span>
            </div>

            <div className="donation-info">

                <span className="category">
                    {donacion.categoria}
                </span>

                <h3>{donacion.titulo}</h3>

                <p>{donacion.descripcion}</p>

                <div className="location">
                    📍 {donacion.ubicacion}
                </div>

                {puedeReservar && (
                    <button
                        className="btn-primary reserve-button"
                        onClick={manejarReserva}
                        disabled={reservando}
                    >
                        {reservando ? "Enviando solicitud..." : "Reservar"}
                    </button>
                )}

                {solicitudEnviada && (
                    <button
                        className="btn-primary reserve-button"
                        disabled
                    >
                        Solicitud enviada
                    </button>
                )}

                {esPropietario && estado === "disponible" && (
                    <button className="btn-primary reserve-button" disabled>
                        Tu publicación
                    </button>
                )}

                {estado !== "disponible" && (
                    <button className="btn-primary reserve-button" disabled>
                        {estado === "reservada"
                            ? "No disponible para reservar"
                            : "Donación entregada"}
                    </button>
                )}

                {mensaje && (
                    <p
                        className={error ? "error-message" : "success-message"}
                        role="status"
                    >
                        {mensaje}
                    </p>
                )}

            </div>
        </article>
    );
}

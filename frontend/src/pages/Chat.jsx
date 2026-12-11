
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
    obtenerMensajes,
    enviarMensaje
} from "../services/api";

export default function Chat() {
    const { reservaId } = useParams();
    const navigate = useNavigate();

    const [mensajes, setMensajes] = useState([]);
    const [usuario, setUsuario] = useState(null);
    const [contenido, setContenido] = useState("");
    const [cargando, setCargando] = useState(true);
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState("");

    const ultimoMensajeRef = useRef(null);

    useEffect(() => {
        try {
            const guardado = JSON.parse(localStorage.getItem("usuario"));
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setUsuario(guardado);
        } catch {
            setUsuario(null);
        }
    }, []);

    async function cargarMensajes(mostrarCarga = false) {
        try {
            if (mostrarCarga) {
                setCargando(true);
            }

            const datos = await obtenerMensajes(reservaId);
            setMensajes(datos);
            setError("");

        } catch (err) {
            setError(err.message || "No se pudieron cargar los mensajes.");
        } finally {
            if (mostrarCarga) {
                setCargando(false);
            }
        }
    }

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        cargarMensajes(true);

        const intervalo = setInterval(() => {
            cargarMensajes(false);
        }, 3000);

        return () => clearInterval(intervalo);
    }, [reservaId]);

    useEffect(() => {
        ultimoMensajeRef.current?.scrollIntoView({
            behavior: "smooth"
        });
    }, [mensajes]);

    async function manejarEnviar(e) {
        e.preventDefault();

        const texto = contenido.trim();

        if (!texto || enviando) return;

        try {
            setEnviando(true);
            setError("");

            await enviarMensaje(reservaId, texto);

            setContenido("");
            await cargarMensajes(false);

        } catch (err) {
            setError(err.message || "No se pudo enviar el mensaje.");
        } finally {
            setEnviando(false);
        }
    }

    if (cargando) {
        return (
            <main className="chat-container">
                <p>Cargando conversación...</p>
            </main>
        );
    }

    if (!localStorage.getItem("token")) {
        return (
            <main className="chat-container">
                <p>Tenés que iniciar sesión para acceder al chat.</p>
                <button onClick={() => navigate("/login")}>
                    Iniciar sesión
                </button>
            </main>
        );
    }

    return (
        <main className="chat-container">
            <header className="chat-header">
                <button
                    type="button"
                    className="chat-back-button"
                    onClick={() => navigate("/cuenta")}
                >
                    ← Volver a mi cuenta
                </button>

                <div>
                    <h1>Conversación</h1>
                    <p>Solicitud #{reservaId}</p>
                </div>
            </header>

            {error && (
                <div className="account-error" role="alert">
                    {error}
                </div>
            )}

            <section className="chat-messages">
                {mensajes.length === 0 ? (
                    <div className="chat-empty">
                        <span>💬</span>
                        <p>Todavía no hay mensajes.</p>
                        <small>¡Podés iniciar la conversación!</small>
                    </div>
                ) : (
                    mensajes.map((mensaje) => {
                        const esMio =
                            mensaje.emisor_id === usuario?.id;

                        return (
                            <div
                                key={mensaje.id}
                                className={`chat-message ${
                                    esMio
                                        ? "chat-message-mine"
                                        : "chat-message-other"
                                }`}
                            >
                                <p>{mensaje.contenido}</p>

                                <small>
                                    {new Date(
                                        mensaje.fecha_envio
                                    ).toLocaleString("es-AR", {
                                        day: "2-digit",
                                        month: "2-digit",
                                        hour: "2-digit",
                                        minute: "2-digit"
                                    })}
                                </small>
                            </div>
                        );
                    })
                )}

                <div ref={ultimoMensajeRef} />
            </section>

            <form className="chat-form" onSubmit={manejarEnviar}>
                <input
                    type="text"
                    value={contenido}
                    onChange={(e) => setContenido(e.target.value)}
                    placeholder="Escribí tu mensaje..."
                    maxLength={2000}
                    disabled={enviando}
                />

                <button
                    type="submit"
                    disabled={enviando || !contenido.trim()}
                >
                    {enviando ? "Enviando..." : "Enviar"}
                </button>
            </form>
        </main>
    );
}

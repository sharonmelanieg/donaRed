
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    obtenerMisPublicaciones,
    obtenerMisReservas,
    obtenerSolicitudesRecibidas,
    obtenerMiPerfil,
    modificarPublicacion,
    eliminarPublicacion,
    cambiarEstadoReserva,
    eliminarReserva
} from "../services/api";

function Cuenta() {
    const navigate = useNavigate();

    const [usuario, setUsuario] = useState(null);
    const [publicaciones, setPublicaciones] = useState([]);
    const [reservas, setReservas] = useState([]);
    const [solicitudes, setSolicitudes] = useState([]);

    const [seccion, setSeccion] = useState("publicaciones");
    const [cargando, setCargando] = useState(true);
    const [procesando, setProcesando] = useState(false);
    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");

    const [publicacionEditando, setPublicacionEditando] = useState(null);
    const [datosEdicion, setDatosEdicion] = useState({
        titulo: "",
        categoria: "",
        descripcion: "",
        ubicacion: "",
        imagen: ""
    });

    const [guardando, setGuardando] = useState(false);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/immutability
        cargarCuenta();
    }, []);

    async function cargarCuenta() {
        try {
            setCargando(true);
            setError("");

            const usuarioGuardado = JSON.parse(
                localStorage.getItem("usuario")
            );

            const token = localStorage.getItem("token");

            if (!usuarioGuardado?.id || !token) {
                setError("Tenés que iniciar sesión para ver tu cuenta.");
                return;
            }

            const usuarioId = usuarioGuardado.id;

            const perfil = await obtenerMiPerfil(usuarioId);
            setUsuario(perfil);

            localStorage.setItem("usuario", JSON.stringify(perfil));

            const [misPublicaciones, misReservas, recibidas] =
                await Promise.all([
                    obtenerMisPublicaciones(usuarioId),
                    obtenerMisReservas(usuarioId),
                    obtenerSolicitudesRecibidas()
                ]);

            setPublicaciones(
                Array.isArray(misPublicaciones)
                    ? misPublicaciones
                    : misPublicaciones.publicaciones ?? []
            );

            setReservas(
                Array.isArray(misReservas)
                    ? misReservas
                    : misReservas.reservas ?? []
            );

            setSolicitudes(
                Array.isArray(recibidas)
                    ? recibidas
                    : recibidas.reservas ?? []
            );

        } catch (err) {
            console.error("Error al cargar la cuenta:", err);
            setError(err.message || "No se pudo cargar tu cuenta.");
        } finally {
            setCargando(false);
        }
    }

    async function actualizarReservas() {
        if (!usuario?.id) return;

        const [misReservas, recibidas] = await Promise.all([
            obtenerMisReservas(usuario.id),
            obtenerSolicitudesRecibidas()
        ]);

        setReservas(
            Array.isArray(misReservas)
                ? misReservas
                : misReservas.reservas ?? []
        );

        setSolicitudes(
            Array.isArray(recibidas)
                ? recibidas
                : recibidas.reservas ?? []
        );
    }

    function abrirChat(reservaId) {
        navigate(`/chat/${reservaId}`);
    }

    async function manejarEstadoReserva(id, estado) {
        try {
            setProcesando(true);
            setError("");
            setMensaje("");

            await cambiarEstadoReserva(id, estado);
            await actualizarReservas();

            const mensajes = {
                aceptada: "Solicitud aceptada. Ya pueden conversar por el chat.",
                rechazada: "Solicitud rechazada.",
                cancelada: "Reserva cancelada.",
                completada: "Donación marcada como completada."
            };

            setMensaje(mensajes[estado] || "Reserva actualizada.");

        } catch (err) {
            console.error("Error al actualizar reserva:", err);
            setError(err.message || "No se pudo actualizar la reserva.");
        } finally {
            setProcesando(false);
        }
    }

    async function manejarEliminarReserva(id) {
        const confirmar = window.confirm(
            "¿Querés eliminar esta reserva de tu cuenta? Esta acción no se puede deshacer."
        );

        if (!confirmar) return;

        try {
            setProcesando(true);
            setError("");
            setMensaje("");

            await eliminarReserva(id);
            await actualizarReservas();

            setMensaje("Reserva eliminada correctamente.");

        } catch (err) {
            console.error("Error al eliminar reserva:", err);
            setError(err.message || "No se pudo eliminar la reserva.");
        } finally {
            setProcesando(false);
        }
    }

    function comenzarEdicion(publicacion) {
        setPublicacionEditando(publicacion.id);

        setDatosEdicion({
            titulo: publicacion.titulo || "",
            categoria: publicacion.categoria || "",
            descripcion: publicacion.descripcion || "",
            ubicacion: publicacion.ubicacion || "",
            imagen: publicacion.imagen || ""
        });

        setMensaje("");
        setError("");
    }

    function cancelarEdicion() {
        setPublicacionEditando(null);

        setDatosEdicion({
            titulo: "",
            categoria: "",
            descripcion: "",
            ubicacion: "",
            imagen: ""
        });
    }

    function manejarCambio(e) {
        const { name, value } = e.target;

        setDatosEdicion((anterior) => ({
            ...anterior,
            [name]: value
        }));
    }

    async function guardarEdicion(e) {
        e.preventDefault();

        try {
            setGuardando(true);
            setError("");
            setMensaje("");

            const resultado = await modificarPublicacion(
                publicacionEditando,
                datosEdicion
            );

            const actualizada = resultado.publicacion || resultado;

            setPublicaciones((anteriores) =>
                anteriores.map((item) =>
                    item.id === publicacionEditando
                        ? { ...item, ...datosEdicion, ...actualizada }
                        : item
                )
            );

            setMensaje("Publicación modificada correctamente.");
            cancelarEdicion();

        } catch (err) {
            setError(err.message || "No se pudo modificar la publicación.");
        } finally {
            setGuardando(false);
        }
    }

    async function manejarEliminar(id) {
        const confirmar = window.confirm(
            "¿Estás seguro de que querés eliminar esta publicación?"
        );

        if (!confirmar) return;

        try {
            setError("");
            setMensaje("");

            await eliminarPublicacion(id);

            setPublicaciones((anteriores) =>
                anteriores.filter((item) => item.id !== id)
            );

            setMensaje("Publicación eliminada correctamente.");

        } catch (err) {
            setError(err.message || "No se pudo eliminar la publicación.");
        }
    }

    if (cargando) {
        return (
            <main className="account-container">
                <p>Cargando tu cuenta...</p>
            </main>
        );
    }

    return (
        <main className="account-container">
            <section className="account-header">
                <h1>Mi cuenta</h1>

                {usuario && (
                    <div className="account-profile">
                        <div className="account-avatar">
                            {(usuario.nombre || "U").charAt(0).toUpperCase()}
                        </div>

                        <div>
                            <h2>{usuario.nombre}</h2>
                            <p>{usuario.email}</p>
                        </div>
                    </div>
                )}
            </section>

            {error && <div className="account-error">{error}</div>}
            {mensaje && <div className="account-success">{mensaje}</div>}

            <section className="account-stats">
                <div className="account-stat">
                    <span>{publicaciones.length}</span>
                    <p>Mis publicaciones</p>
                </div>

                <div className="account-stat">
                    <span>{reservas.length}</span>
                    <p>Mis reservas</p>
                </div>

                <div className="account-stat">
                    <span>{solicitudes.length}</span>
                    <p>Solicitudes recibidas</p>
                </div>
            </section>

            <nav className="account-tabs">
                <button
                    type="button"
                    className={seccion === "publicaciones" ? "active" : ""}
                    onClick={() => setSeccion("publicaciones")}
                >
                    Mis publicaciones
                </button>

                <button
                    type="button"
                    className={seccion === "reservas" ? "active" : ""}
                    onClick={() => setSeccion("reservas")}
                >
                    Mis reservas
                </button>

                <button
                    type="button"
                    className={seccion === "solicitudes" ? "active" : ""}
                    onClick={() => setSeccion("solicitudes")}
                >
                    Solicitudes recibidas ({solicitudes.length})
                </button>
            </nav>

            {seccion === "publicaciones" && (
                <section className="account-section">
                    <h2>Mis publicaciones</h2>

                    {publicaciones.length === 0 ? (
                        <p className="account-empty">
                            Todavía no publicaste ninguna donación.
                        </p>
                    ) : (
                        <div className="account-list">
                            {publicaciones.map((item) => (
                                <article className="account-item" key={item.id}>
                                    {publicacionEditando === item.id ? (
                                        <form
                                            className="account-edit-form"
                                            onSubmit={guardarEdicion}
                                        >
                                            <h3>Editar publicación</h3>

                                            <label>Título</label>
                                            <input
                                                name="titulo"
                                                value={datosEdicion.titulo}
                                                onChange={manejarCambio}
                                                required
                                            />

                                            <label>Categoría</label>
                                            <input
                                                name="categoria"
                                                value={datosEdicion.categoria}
                                                onChange={manejarCambio}
                                                required
                                            />

                                            <label>Descripción</label>
                                            <textarea
                                                name="descripcion"
                                                value={datosEdicion.descripcion}
                                                onChange={manejarCambio}
                                            />

                                            <label>Ubicación</label>
                                            <input
                                                name="ubicacion"
                                                value={datosEdicion.ubicacion}
                                                onChange={manejarCambio}
                                            />

                                            <label>URL de la imagen</label>
                                            <input
                                                name="imagen"
                                                type="url"
                                                value={datosEdicion.imagen}
                                                onChange={manejarCambio}
                                            />

                                            <div className="account-item-actions">
                                                <button type="submit" disabled={guardando}>
                                                    {guardando ? "Guardando..." : "Guardar cambios"}
                                                </button>

                                                <button
                                                    type="button"
                                                    className="cancel-button"
                                                    onClick={cancelarEdicion}
                                                >
                                                    Cancelar
                                                </button>
                                            </div>
                                        </form>
                                    ) : (
                                        <>
                                            {item.imagen && (
                                                <img
                                                    className="account-item-image"
                                                    src={item.imagen}
                                                    alt={item.titulo}
                                                />
                                            )}

                                            <div className="account-item-content">
                                                <span className="account-category">
                                                    {item.categoria}
                                                </span>

                                                <h3>{item.titulo}</h3>
                                                <p>{item.descripcion}</p>
                                                <p>
                                                    <strong>Estado:</strong> {item.estado}
                                                </p>

                                                <div className="account-item-actions">
                                                    <button
                                                        type="button"
                                                        onClick={() => comenzarEdicion(item)}
                                                    >
                                                        Editar
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="delete-button"
                                                        onClick={() => manejarEliminar(item.id)}
                                                    >
                                                        Eliminar
                                                    </button>
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            )}

            {seccion === "reservas" && (
                <section className="account-section">
                    <h2>Mis reservas</h2>

                    {reservas.length === 0 ? (
                        <p className="account-empty">
                            Todavía no realizaste ninguna reserva.
                        </p>
                    ) : (
                        <div className="account-list">
                            {reservas.map((reserva) => (
                                <article className="account-item" key={reserva.id}>
                                    {reserva.publicaciones?.imagen && (
                                        <img
                                            className="account-item-image"
                                            src={reserva.publicaciones.imagen}
                                            alt={reserva.publicaciones.titulo}
                                        />
                                    )}

                                    <div className="account-item-content">
                                        <h3>
                                            {reserva.publicaciones?.titulo ||
                                                `Reserva #${reserva.id}`}
                                        </h3>

                                        <p>{reserva.publicaciones?.descripcion}</p>

                                        <p>
                                            <strong>Estado:</strong> {reserva.estado}
                                        </p>

                                        {reserva.estado === "aceptada" && (
                                            <button
                                                type="button"
                                                onClick={() => abrirChat(reserva.id)}
                                            >
                                                💬 Abrir chat con el dueño
                                            </button>
                                        )}

                                        {reserva.estado === "completada" && (
                                            <button
                                                type="button"
                                                onClick={() => abrirChat(reserva.id)}
                                            >
                                                💬 Ver conversación
                                            </button>
                                        )}

                                        {["pendiente", "aceptada"].includes(reserva.estado) && (
                                            <button
                                                type="button"
                                                className="cancel-button"
                                                disabled={procesando}
                                                onClick={() =>
                                                    manejarEstadoReserva(
                                                        reserva.id,
                                                        "cancelada"
                                                    )
                                                }
                                            >
                                                Cancelar reserva
                                            </button>
                                        )}

                                        {["cancelada", "rechazada"].includes(reserva.estado) && (
                                            <button
                                                type="button"
                                                className="delete-button"
                                                disabled={procesando}
                                                onClick={() =>
                                                    manejarEliminarReserva(reserva.id)
                                                }
                                            >
                                                Eliminar reserva
                                            </button>
                                        )}
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            )}

            {seccion === "solicitudes" && (
                <section className="account-section">
                    <h2>Solicitudes recibidas</h2>

                    {solicitudes.length === 0 ? (
                        <p className="account-empty">
                            Todavía no recibiste solicitudes para tus publicaciones.
                        </p>
                    ) : (
                        <div className="account-list">
                            {solicitudes.map((reserva) => (
                                <article className="account-item" key={reserva.id}>
                                    {reserva.publicaciones?.imagen && (
                                        <img
                                            className="account-item-image"
                                            src={reserva.publicaciones.imagen}
                                            alt={reserva.publicaciones.titulo}
                                        />
                                    )}

                                    <div className="account-item-content">
                                        <h3>
                                            {reserva.publicaciones?.titulo ||
                                                `Reserva #${reserva.id}`}
                                        </h3>

                                        <p>
                                            <strong>Solicitante:</strong>{" "}
                                            {reserva.usuarios?.nombre ||
                                                reserva.nombre ||
                                                "Usuario"}
                                        </p>

                                        <p>
                                            <strong>Email:</strong>{" "}
                                            {reserva.usuarios?.email ||
                                                reserva.email ||
                                                "No disponible"}
                                        </p>

                                        <p>
                                            <strong>Estado:</strong> {reserva.estado}
                                        </p>

                                        {reserva.estado === "pendiente" && (
                                            <div className="account-item-actions">
                                                <button
                                                    type="button"
                                                    disabled={procesando}
                                                    onClick={() =>
                                                        manejarEstadoReserva(
                                                            reserva.id,
                                                            "aceptada"
                                                        )
                                                    }
                                                >
                                                    Aceptar
                                                </button>

                                                <button
                                                    type="button"
                                                    className="delete-button"
                                                    disabled={procesando}
                                                    onClick={() =>
                                                        manejarEstadoReserva(
                                                            reserva.id,
                                                            "rechazada"
                                                        )
                                                    }
                                                >
                                                    Rechazar
                                                </button>
                                            </div>
                                        )}

                                        {reserva.estado === "aceptada" && (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() => abrirChat(reserva.id)}
                                                >
                                                    💬 Abrir chat con el solicitante
                                                </button>

                                                <button
                                                    type="button"
                                                    disabled={procesando}
                                                    onClick={() =>
                                                        manejarEstadoReserva(
                                                            reserva.id,
                                                            "completada"
                                                        )
                                                    }
                                                >
                                                    Marcar como completada
                                                </button>
                                            </>
                                        )}

                                        {reserva.estado === "completada" && (
                                            <button
                                                type="button"
                                                onClick={() => abrirChat(reserva.id)}
                                            >
                                                💬 Ver conversación
                                            </button>
                                        )}
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            )}
        </main>
    );
}

export default Cuenta;


import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Registro() {
    const navigate = useNavigate();

    const [nombre, setNombre] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmarPassword, setConfirmarPassword] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [tipoMensaje, setTipoMensaje] = useState("");
    const [cargando, setCargando] = useState(false);

    async function handleRegistro(e) {
        e.preventDefault();
        setMensaje("");

        if (password.length < 6) {
            setTipoMensaje("error");
            setMensaje("La contraseña debe tener al menos 6 caracteres.");
            return;
        }

        if (password !== confirmarPassword) {
            setTipoMensaje("error");
            setMensaje("Las contraseñas no coinciden.");
            return;
        }

        setCargando(true);

        try {
            const respuesta = await fetch(
                `${import.meta.env.VITE_API_URL}/usuarios/registrarse`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        nombre: nombre.trim(),
                        email: email.trim(),
                        password
                    })
                }
            );

            const resultado = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(
                    resultado.mensaje || "No se pudo crear la cuenta."
                );
            }

            setTipoMensaje("exito");
            setMensaje("¡Tu cuenta fue creada correctamente!");

            setNombre("");
            setEmail("");
            setPassword("");
            setConfirmarPassword("");

            setTimeout(() => {
                navigate("/login");
            }, 1500);

        } catch (error) {
            setTipoMensaje("error");
            setMensaje(error.message);
        } finally {
            setCargando(false);
        }
    }

    return (
        <main className="auth-page">
            <section className="auth-card">

                <div className="auth-icon">♥</div>

                <span className="eyebrow">
                    BIENVENIDO A DONARED
                </span>

                <h1>Creá tu cuenta</h1>

                <p className="auth-description">
                    Sumate a una comunidad donde compartir
                    puede hacer la diferencia.
                </p>

                <form onSubmit={handleRegistro} className="auth-form">

                    <div className="form-group">
                        <label htmlFor="nombre">Nombre completo</label>
                        <input
                            id="nombre"
                            type="text"
                            placeholder="Ingresá tu nombre"
                            value={nombre}
                            onChange={(e) => setNombre(e.target.value)}
                            required
                            autoComplete="name"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="email">Correo electrónico</label>
                        <input
                            id="email"
                            type="email"
                            placeholder="ejemplo@correo.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            autoComplete="email"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Contraseña</label>
                        <input
                            id="password"
                            type="password"
                            placeholder="Mínimo 6 caracteres"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            minLength={6}
                            autoComplete="new-password"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="confirmarPassword">
                            Confirmar contraseña
                        </label>
                        <input
                            id="confirmarPassword"
                            type="password"
                            placeholder="Repetí tu contraseña"
                            value={confirmarPassword}
                            onChange={(e) => setConfirmarPassword(e.target.value)}
                            required
                            minLength={6}
                            autoComplete="new-password"
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn-primary auth-submit"
                        disabled={cargando}
                    >
                        {cargando ? "Creando cuenta..." : "Crear mi cuenta"}
                    </button>

                </form>

                {mensaje && (
                    <div className={`auth-message ${tipoMensaje}`}>
                        {mensaje}
                    </div>
                )}

                <div className="auth-footer">
                    ¿Ya tenés una cuenta?
                    <Link to="/login"> Iniciá sesión</Link>
                </div>

                <Link to="/" className="auth-back">
                    ← Volver al inicio
                </Link>

            </section>
        </main>
    );
}

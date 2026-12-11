
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { iniciarSesion } from "../services/api";

export default function Login() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [cargando, setCargando] = useState(false);

    async function handleLogin(e) {
        e.preventDefault();

        setMensaje("");
        setCargando(true);

        try {
            const resultado = await iniciarSesion({
                email: email.trim(),
                password
            });

            // Guardar los datos de la sesión
            localStorage.setItem("token", resultado.token);
            localStorage.setItem(
                "usuario",
                JSON.stringify(resultado.usuario)
            );

            window.dispatchEvent(new Event("sesionActualizada"));

navigate("/donaciones");

        } catch (error) {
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

                <h1>¡Qué bueno verte!</h1>

                <p className="auth-description">
                    Iniciá sesión para conectar con personas
                    que quieren compartir y ayudar.
                </p>

                <form onSubmit={handleLogin} className="auth-form">

                    <div className="form-group">
                        <label htmlFor="email">
                            Correo electrónico
                        </label>

                        <input
                            id="email"
                            type="email"
                            placeholder="ejemplo@correo.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">
                            Contraseña
                        </label>

                        <input
                            id="password"
                            type="password"
                            placeholder="Ingresá tu contraseña"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="current-password"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn-primary auth-submit"
                        disabled={cargando}
                    >
                        {cargando ? "Ingresando..." : "Iniciar sesión"}
                    </button>

                </form>

                {mensaje && (
                    <div className="auth-message error">
                        {mensaje}
                    </div>
                )}

                <div className="auth-footer">
                    ¿Todavía no tenés una cuenta?
                    <Link to="/registro"> Registrate</Link>
                </div>

                <Link to="/" className="auth-back">
                    ← Volver al inicio
                </Link>

            </section>
        </main>
    );
}

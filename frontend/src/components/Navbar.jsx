
import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

export default function Navbar() {
    const [usuario, setUsuario] = useState(() => {
        const guardado = localStorage.getItem("usuario");
        return guardado ? JSON.parse(guardado) : null;
    });

    const [menuAbierto, setMenuAbierto] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        function actualizarUsuario() {
            const guardado = localStorage.getItem("usuario");
            setUsuario(guardado ? JSON.parse(guardado) : null);
        }

        window.addEventListener("storage", actualizarUsuario);
        window.addEventListener("sesionActualizada", actualizarUsuario);

        return () => {
            window.removeEventListener("storage", actualizarUsuario);
            window.removeEventListener("sesionActualizada", actualizarUsuario);
        };
    }, []);

    function cerrarSesion() {
        localStorage.removeItem("token");
        localStorage.removeItem("usuario");

        setUsuario(null);
        setMenuAbierto(false);

        window.dispatchEvent(new Event("sesionActualizada"));

        navigate("/");
    }

    const nombre = usuario?.nombre || usuario?.email || "Mi cuenta";

    return (
        <header className="navbar">
            <Link to="/" className="brand">
                <span className="brand-icon">♥</span>
                <span>DonaRed</span>
            </Link>

            <nav>
                <NavLink to="/">Inicio</NavLink>
                <NavLink to="/donaciones">Donaciones</NavLink>
                <NavLink to="/publicar">Publicar</NavLink>
            </nav>

            <div className="nav-actions">
                {usuario ? (
                    <div className="account-menu">
                        <button
                            type="button"
                            className="account-button"
                            onClick={() => setMenuAbierto(!menuAbierto)}
                        >
                            <span className="account-avatar">
                                {nombre.charAt(0).toUpperCase()}
                            </span>

                            <span>{nombre}</span>
                            <span>⌄</span>
                        </button>

                        {menuAbierto && (
                            <div className="account-dropdown">
                                <Link
                                    to="/cuenta"
                                    onClick={() => setMenuAbierto(false)}
                                >
                                    Mi cuenta
                                </Link>

                                <Link
                                    to="/cuenta"
                                    onClick={() => setMenuAbierto(false)}
                                >
                                    Mis publicaciones
                                </Link>

                                <Link
                                    to="/cuenta"
                                    onClick={() => setMenuAbierto(false)}
                                >
                                    Mis reservas
                                </Link>

                                <button
                                    type="button"
                                    onClick={cerrarSesion}
                                >
                                    Cerrar sesión
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    <>
                        <Link to="/login" className="login-link">
                            Iniciar sesión
                        </Link>

                        <Link to="/registro" className="btn-primary">
                            Registrarme
                        </Link>
                    </>
                )}
            </div>
        </header>
    );
}

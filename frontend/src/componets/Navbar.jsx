
import { Link, NavLink } from "react-router-dom";

export default function Navbar() {
    return (
        <header className="navbar">
            <Link to="/" className="brand">
                <span className="brand-icon">♥</span>
                <span>Ayuda Solidaria</span>
            </Link>

            <nav>
                <NavLink to="/">Inicio</NavLink>
                <NavLink to="/donaciones">Donaciones</NavLink>
                <NavLink to="/publicar">Publicar</NavLink>
            </nav>

            <div className="nav-actions">
                <Link to="/login" className="login-link">
                    Iniciar sesión
                </Link>
                <Link to="/registro" className="btn-primary">
                    Registrarme
                </Link>
            </div>
        </header>
    );
}


import { Link } from "react-router-dom";

export default function Home() {
    return (
        <main>
            <section className="hero">
                <div className="hero-content">
                    <span className="eyebrow">
                        UNA COMUNIDAD QUE COMPARTE
                    </span>

                    <h1>
                        Compartir nos hace bien.
                    </h1>

                    <p>
                        Lo que ya no necesitás puede
                        convertirse en una gran ayuda
                        para otra persona.
                    </p>

                    <div className="hero-buttons">
                        <Link to="/donaciones" className="btn-light">
                            Explorar donaciones
                        </Link>

                        <Link to="/publicar" className="btn-outline">
                            Publicar una donación
                        </Link>
                    </div>
                </div>

                <div className="hero-decoration">
                    <div className="heart-circle">♥</div>
                    <span>Dar es compartir</span>
                </div>
            </section>

            <section className="welcome-section">
                <span className="eyebrow">NUESTRA COMUNIDAD</span>
                <h2>Pequeños gestos, grandes ayudas.</h2>
                <p>
                    Encontrá objetos que otras personas
                    ofrecen gratuitamente y compartí
                    aquello que pueda ayudar a alguien.
                </p>
            </section>

            <section className="categories-section">
                <h2>¿Qué estás buscando?</h2>

                <div className="category-grid">
                    {[
                        ["👕", "Ropa"],
                        ["📚", "Educación"],
                        ["🏠", "Hogar"],
                        ["🥫", "Alimentos"]
                    ].map(([icon, name]) => (
                        <Link
                            to={`/donaciones?categoria=${name}`}
                            className="category-card"
                            key={name}
                        >
                            <span>{icon}</span>
                            <h3>{name}</h3>
                        </Link>
                    ))}
                </div>
            </section>
        </main>
    );
}


import { Link } from "react-router-dom";

const categorias = [
    { nombre: "Ropa", icono: "👕", detalle: "Prendas para dar una nueva oportunidad", color: "lavanda" },
    { nombre: "Educación", icono: "📚", detalle: "Libros y útiles para aprender", color: "celeste" },
    { nombre: "Hogar", icono: "🪴", detalle: "Objetos para hacer un hogar", color: "verde" },
    { nombre: "Alimentos", icono: "🥫", detalle: "Alimentos para compartir", color: "durazno" },
];

export default function Home() {
    return (
        <main className="home-page">

            <section className="hero">
                <div className="hero-content">
                    <span className="eyebrow">♥ UNA COMUNIDAD QUE COMPARTE</span>

                    <h1>
                        Lo que ya no necesitás,
                        <span> puede cambiarle el día a alguien.</span>
                    </h1>

                    <p>
                        En DonaRed conectamos personas que quieren ayudar
                        con personas que necesitan una oportunidad.
                        Porque compartir siempre vale la pena.
                    </p>

                    <div className="hero-buttons">
                        <Link to="/donaciones" className="btn-primary">
                            Explorar donaciones →
                        </Link>

                        <Link to="/publicar" className="btn-outline">
                            Quiero donar
                        </Link>
                    </div>

                    <div className="hero-note">
                        <span>✓</span> Todas las publicaciones son gratuitas
                    </div>
                </div>

                <div className="hero-visual">
                    <div className="hero-circle">
                        <span className="hero-heart">♥</span>
                        <span className="hero-message">Dar es compartir</span>
                    </div>
                    <div className="floating-card floating-one">
                        <span>📦</span>
                        <div>
                            <strong>Dar una segunda oportunidad</strong>
                            <small>Un pequeño gesto importa</small>
                        </div>
                    </div>
                    <div className="floating-card floating-two">
                        <span>💚</span>
                        <strong>Compartir hace bien</strong>
                    </div>
                </div>
            </section>

            <section className="categories-section">
                <div className="section-heading">
                    <div>
                        <span className="eyebrow">ENCONTRÁ LO QUE NECESITÁS</span>
                        <h2>Explorá por categorías</h2>
                        <p>Hay muchas cosas que pueden encontrar un nuevo hogar.</p>
                    </div>
                    <Link to="/donaciones" className="see-all">
                        Ver todas las donaciones →
                    </Link>
                </div>

                <div className="category-grid">
                    {categorias.map((categoria) => (
                        <Link
                            to={`/donaciones?categoria=${encodeURIComponent(categoria.nombre)}`}
                            className={`category-card ${categoria.color}`}
                            key={categoria.nombre}
                        >
                            <div className="category-illustration">
                                <span>{categoria.icono}</span>
                            </div>
                            <div className="category-description">
                                <h3>{categoria.nombre}</h3>
                                <p>{categoria.detalle}</p>
                                <span className="category-arrow">Explorar →</span>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            <section className="how-section">
                <div className="section-heading centered">
                    <span className="eyebrow">ASÍ DE SIMPLE</span>
                    <h2>Dar y recibir, en tres pasos</h2>
                    <p>Una forma sencilla de ayudarnos entre todos.</p>
                </div>

                <div className="steps-grid">
                    <article className="step-card">
                        <span className="step-number">01</span>
                        <div className="step-icon">🔎</div>
                        <h3>Encontrá</h3>
                        <p>Explorá las publicaciones y descubrí objetos que pueden servirte.</p>
                    </article>

                    <article className="step-card">
                        <span className="step-number">02</span>
                        <div className="step-icon">🤝</div>
                        <h3>Conectá</h3>
                        <p>Solicitá una donación y coordiná con quien la ofrece.</p>
                    </article>

                    <article className="step-card">
                        <span className="step-number">03</span>
                        <div className="step-icon">💚</div>
                        <h3>Compartí</h3>
                        <p>Si tenés algo que ya no usás, publicalo y ayudá a otra persona.</p>
                    </article>
                </div>
            </section>

            <section className="home-cta">
                <div>
                    <span className="eyebrow">CADA OBJETO PUEDE AYUDAR</span>
                    <h2>¿Tenés algo para compartir?</h2>
                    <p>Publicalo gratis y encontrale un nuevo hogar.</p>
                </div>
                <Link to="/publicar" className="btn-primary">
                    Publicar una donación →
                </Link>
            </section>

        </main>
    );
}

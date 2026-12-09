
export default function DonacionCard({ donacion }) {
    return (
        <article className="donation-card">
            <div className="donation-image">
                {donacion.imagen ? (
                    <img
                        src={donacion.imagen}
                        alt={donacion.titulo}
                    />
                ) : (
                    <div className="image-placeholder">
                        ♥
                    </div>
                )}

                <span className="available-tag">
                    Disponible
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

                <button
                    className="btn-primary reserve-button"
                    onClick={() => {
                        window.location.href =
                            `/donaciones/${donacion.id}`;
                    }}
                >
                    Ver donación
                </button>
            </div>
        </article>
    );
}

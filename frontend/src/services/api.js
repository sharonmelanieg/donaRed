
const API_URL = import.meta.env.VITE_API_URL;

export async function obtenerDonaciones() {
    const response = await fetch(
        `${API_URL}/publicaciones/disponibles`
    );

    if (!response.ok) {
        throw new Error("No se pudieron cargar las donaciones");
    }

    const resultado = await response.json();

    // Adaptamos la respuesta del backend.
    return Array.isArray(resultado)
        ? resultado
        : resultado.publicaciones ?? [];
}

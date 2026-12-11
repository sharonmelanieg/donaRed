
const API_URL = import.meta.env.VITE_API_URL;

async function solicitar(endpoint, opciones = {}) {
    const response = await fetch(`${API_URL}${endpoint}`, {
        ...opciones,
        headers: {
            "Content-Type": "application/json",
            ...opciones.headers
        }
    });

    const resultado = await response.json();

    if (!response.ok) {
        throw new Error(
            resultado.mensaje || "Ocurrió un error al comunicarse con el servidor."
        );
    }

    return resultado;
}

export async function obtenerDonaciones() {
    const resultado = await solicitar("/publicaciones");
    return resultado.publicaciones ?? [];
}

export async function registrarUsuario(datosUsuario) {
    return await solicitar("/usuarios/registrarse", {
        method: "POST",
        body: JSON.stringify(datosUsuario)
    });
}

export async function iniciarSesion(datosUsuario) {
    return await solicitar("/usuarios/login", {
        method: "POST",
        body: JSON.stringify(datosUsuario)
    });
}

// Obtener publicaciones propias
export async function obtenerMisPublicaciones(usuarioId) {
    const token = localStorage.getItem("token");

    return await solicitar(`/publicaciones/usuario/${usuarioId}`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
}

// Obtener reservas propias
export async function obtenerMisReservas(usuarioId) {
    const token = localStorage.getItem("token");

    console.log("Token enviado a reservas:", {
        existe: !!token,
        partes: token ? token.split(".").length : 0
    });

    return await solicitar(`/reservas/usuarios/${usuarioId}`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
}

// Modificar datos del perfil
export async function modificarPerfil(usuarioId, datos) {
    const token = localStorage.getItem("token");

    return await solicitar(`/usuarios/${usuarioId}`, {
        method: "PATCH",
        headers: {
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(datos)
    });
}

export async function obtenerMiPerfil(usuarioId) {
    const token = localStorage.getItem("token");

    return await solicitar(`/usuarios/${usuarioId}`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
}

export async function crearPublicacion(datos) {
    const token = localStorage.getItem("token");

    return await solicitar("/publicaciones", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(datos)
    });
}

export async function modificarPublicacion(id, datos) {
    const token = localStorage.getItem("token");

    return await solicitar(`/publicaciones/${id}`, {
        method: "PATCH",
        headers: {
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(datos)
    });
}

export async function eliminarPublicacion(id) {
    const token = localStorage.getItem("token");

    return await solicitar(`/publicaciones/${id}`, {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
}


export async function crearReserva(publicacionId) {
    const token = localStorage.getItem("token");

    return await solicitar("/reservas/crearReserva", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ publicacionId })
    });
}

export async function obtenerSolicitudesRecibidas() {
    const token = localStorage.getItem("token");

    return await solicitar("/reservas/recibidas", {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
}

export async function cambiarEstadoReserva(id, estado) {
    const token = localStorage.getItem("token");

    return await solicitar(`/reservas/${id}/estado`, {
        method: "PATCH",
        headers: {
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ estado })
    });
}

export async function eliminarReserva(id) {
    const token = localStorage.getItem("token");

    return await solicitar(`/reservas/${id}`, {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
}



export async function obtenerMensajes(reservaId) {
    const token = localStorage.getItem("token");

    const resultado = await solicitar(
        `/reservas/${reservaId}/mensajes`,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    return resultado.mensajes ?? [];
}

export async function enviarMensaje(reservaId, contenido) {
    const token = localStorage.getItem("token");

    return await solicitar(
        `/reservas/${reservaId}/mensajes`,
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ contenido })
        }
    );
}

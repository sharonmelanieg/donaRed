
import { supabase, crearClienteUsuario } from '../config/supabase.js';
import { estadosPermitidos } from '../data/reservas.js';

// Obtener las reservas del usuario que inició sesión
export async function reservasPorUsuario(usuarioId, token) {
    const cliente = crearClienteUsuario(token);

    const { data, error } = await cliente
        .from('reservas')
        .select(`
            *,
            publicaciones (
                id,
                titulo,
                descripcion,
                categoria,
                imagen,
                ubicacion,
                estado,
                usuario_id
            )
        `)
        .eq('usuario_id', usuarioId);

    if (error) throw error;
    return data;
}

// Obtener las solicitudes recibidas por el dueño
export async function reservasRecibidas(usuarioId, token) {
    const cliente = crearClienteUsuario(token);

    const { data, error } = await cliente
        .from('reservas')
        .select(`
            *,
            publicaciones!inner (
                id,
                titulo,
                descripcion,
                categoria,
                imagen,
                ubicacion,
                estado,
                usuario_id
            ),
            usuarios:usuario_id (
                id,
                nombre,
                email
            )
        `)
        .eq('publicaciones.usuario_id', usuarioId);

    if (error) throw error;
    return data;
}

// Crear una reserva
export async function crearReserva(publicacionId, usuarioId, token) {
    const cliente = crearClienteUsuario(token);

    // Comprobar que la publicación exista y esté disponible
    const { data: publicacion, error: errorPublicacion } = await cliente
        .from('publicaciones')
        .select('id, usuario_id, estado, titulo')
        .eq('id', publicacionId)
        .single();

    if (errorPublicacion || !publicacion) {
        throw new Error('La publicación no existe');
    }

    if (publicacion.usuario_id === usuarioId) {
        throw new Error('No podés reservar tu propia publicación');
    }

    if (publicacion.estado !== 'disponible') {
        throw new Error('Esta publicación ya no está disponible');
    }

    // Evitar solicitudes duplicadas para la misma publicación
    const { data: reservasExistentes, error: errorReservas } = await cliente
        .from('reservas')
        .select('id, estado')
        .eq('publicacion_id', publicacionId)
        .in('estado', ['pendiente', 'aceptada']);

    if (errorReservas) throw errorReservas;

    if (reservasExistentes.length > 0) {
        throw new Error('Esta publicación ya tiene una reserva pendiente o aceptada');
    }

    const { data, error } = await cliente
        .from('reservas')
        .insert({
            usuario_id: usuarioId,
            publicacion_id: publicacionId,
            estado: 'pendiente'
        })
        .select()
        .single();

    if (error) throw error;
    return data;
}

// Cambiar el estado de una reserva
export async function actualizarEstadoDeReserva(id, estado, usuarioId, token) {
    if (!estadosPermitidos.includes(estado)) {
        throw new Error('El estado enviado no es válido');
    }

    const cliente = crearClienteUsuario(token);

    const { data: reserva, error: errorReserva } = await cliente
        .from('reservas')
        .select(`
            *,
            publicaciones (
                id,
                usuario_id,
                estado
            )
        `)
        .eq('id', id)
        .single();

    if (errorReserva || !reserva) {
        throw new Error('La reserva no existe');
    }

    const esSolicitante = reserva.usuario_id === usuarioId;
    const esDuenio = reserva.publicaciones?.usuario_id === usuarioId;

    if (!esSolicitante && !esDuenio) {
        throw new Error('No tenés permiso para modificar esta reserva');
    }

    // El solicitante solamente puede cancelar su reserva
    if (esSolicitante && !esDuenio) {
        if (estado !== 'cancelada') {
            throw new Error('Solo podés cancelar tu propia reserva');
        }

        if (!['pendiente', 'aceptada'].includes(reserva.estado)) {
            throw new Error('Esta reserva ya no se puede cancelar');
        }
    }

    // Transiciones permitidas para el dueño
    if (esDuenio) {
        const transicionesPermitidas = {
            pendiente: ['aceptada', 'rechazada'],
            aceptada: ['completada', 'rechazada']
        };

        if (!transicionesPermitidas[reserva.estado]?.includes(estado)) {
            throw new Error('No se puede realizar ese cambio de estado');
        }
    }

    // Actualizar reserva
    const { data: reservaActualizada, error: errorActualizacion } =
        await cliente
            .from('reservas')
            .update({ estado })
            .eq('id', id)
            .select()
            .single();

    if (errorActualizacion) throw errorActualizacion;

    // Aceptada: publicación reservada
    if (estado === 'aceptada') {
        const { error } = await cliente
            .from('publicaciones')
            .update({ estado: 'reservada' })
            .eq('id', reserva.publicacion_id)
            .eq('usuario_id', usuarioId);

        if (error) throw error;
    }

    // Completada: publicación entregada
    if (estado === 'completada') {
        const { error } = await cliente
            .from('publicaciones')
            .update({ estado: 'entregada' })
            .eq('id', reserva.publicacion_id)
            .eq('usuario_id', usuarioId);

        if (error) throw error;
    }

    // Rechazada o cancelada después de aceptada:
    // devolver publicación a disponible
    if (
        ['rechazada', 'cancelada'].includes(estado) &&
        reserva.estado === 'aceptada'
    ) {
        const { error } = await cliente
            .from('publicaciones')
            .update({ estado: 'disponible' })
            .eq('id', reserva.publicacion_id)
            .eq('usuario_id', reserva.publicaciones.usuario_id);

        if (error) throw error;
    }

    return reservaActualizada;
}

export async function eliminarReserva(id) {
    const { data, error } = await supabase
        .from('reservas')
        .delete()
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;

    return data;
}

export async function reservasPorId(id, token) {
    const cliente = crearClienteUsuario(token);

    const { data, error } = await cliente
        .from('reservas')
        .select(`
            *,
            publicaciones (
                id,
                titulo,
                usuario_id
            )
        `)
        .eq('id', id)
        .single();

    if (error) throw error;

    return data;
}


export async function reservasPorPublicacion(publicacionId, token) {
    const cliente = crearClienteUsuario(token);

    const { data, error } = await cliente
        .from('reservas')
        .select('*')
        .eq('publicacion_id', publicacionId);

    if (error) throw error;

    return data;
}


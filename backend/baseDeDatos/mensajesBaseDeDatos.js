
import { crearClienteUsuario } from '../config/supabase.js';

// Verificar que el usuario participe de la reserva
async function verificarParticipante(reservaId, usuarioId, token) {
    const cliente = crearClienteUsuario(token);

    const { data: reserva, error } = await cliente
        .from('reservas')
        .select('id, usuario_id, publicacion_id, estado')
        .eq('id', reservaId)
        .single();

    if (error || !reserva) {
        throw new Error('No se encontró la reserva.');
    }

    const { data: publicacion, error: errorPublicacion } = await cliente
        .from('publicaciones')
        .select('usuario_id')
        .eq('id', reserva.publicacion_id)
        .single();

    if (errorPublicacion || !publicacion) {
        throw new Error('No se encontró la publicación.');
    }

    const esSolicitante = reserva.usuario_id === usuarioId;
    const esDuenio = publicacion.usuario_id === usuarioId;

    if (!esSolicitante && !esDuenio) {
        throw new Error('No tenés permiso para acceder a esta conversación.');
    }

    return reserva;
}

// Obtener todos los mensajes de una reserva
export async function obtenerMensajes(reservaId, usuarioId, token) {
    await verificarParticipante(reservaId, usuarioId, token);

    const cliente = crearClienteUsuario(token);

    const { data, error } = await cliente
        .from('mensajes')
        .select('*')
        .eq('reserva_id', reservaId)
        .order('fecha_envio', { ascending: true });

    if (error) throw error;

    return data;
}

// Enviar un mensaje
export async function enviarMensaje(reservaId, usuarioId, contenido, token) {
    const cliente = crearClienteUsuario(token);

    // Comprobar identidad real del token
    const { data: authData, error: authError } =
        await cliente.auth.getUser(token);

    console.log('USUARIO DEL TOKEN:', authData?.user?.id);
    console.log('USUARIO RECIBIDO:', usuarioId);
    console.log('ERROR AUTH:', authError?.message);

    if (authError || !authData?.user) {
        throw new Error('No se pudo verificar la sesión.');
    }

    if (authData.user.id !== usuarioId) {
        throw new Error('El usuario autenticado no coincide con el emisor.');
    }

    const reserva = await verificarParticipante(
        reservaId,
        usuarioId,
        token
    );

    if (reserva.estado !== 'aceptada') {
        throw new Error('La reserva no está aceptada.');
    }

    const texto = contenido?.trim();

    if (!texto) {
        throw new Error('El mensaje no puede estar vacío.');
    }

    const { data, error } = await cliente
        .from('mensajes')
        .insert({
            reserva_id: Number(reservaId),
            emisor_id: authData.user.id,
            contenido: texto
        })
        .select()
        .single();

    if (error) {
        console.error('ERROR INSERT MENSAJE:', error);
        throw error;
    }

    return data;
}

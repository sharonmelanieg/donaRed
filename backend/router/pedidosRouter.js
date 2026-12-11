
import express from 'express';
import { supabase } from '../config/supabase.js';

import {
    reservasPorId,
    reservasPorUsuario,
    reservasPorPublicacion,
    crearReserva,
    actualizarEstadoDeReserva
} from '../baseDeDatos/reservasBaseDeDatos.js';

const reservas = express.Router();

async function obtenerUsuario(req) {
    const authorization = req.headers.authorization || '';

    if (!authorization.startsWith('Bearer ')) {
        throw new Error('No se recibió el token de autenticación');
    }

    const token = authorization.substring(7).trim();

    const { data: { user }, error } =
        await supabase.auth.getUser(token);

    if (error || !user) {
        throw new Error('La sesión es inválida o expiró');
    }

    return { user, token };
}

// Obtener una reserva por ID
reservas.get('/:id', async (req, res) => {
    try {
        const { user, token } = await obtenerUsuario(req);

        const resultado = await reservasPorId(req.params.id, token);

        if (
            resultado.usuario_id !== user.id &&
            resultado.publicaciones?.usuario_id !== user.id
        ) {
            return res.status(403).json({
                mensaje: 'No tenés permiso para consultar esta reserva'
            });
        }

        res.status(200).json(resultado);

    } catch (error) {
        console.error('Error:', error.message);
        res.status(400).json({ mensaje: error.message });
    }
});

// Obtener reservas de un usuario
reservas.get('/usuario/:usuarioId', async (req, res) => {
    try {
        const { user, token } = await obtenerUsuario(req);

        if (user.id !== req.params.usuarioId) {
            return res.status(403).json({
                mensaje: 'No podés consultar las reservas de otro usuario'
            });
        }

        const resultado = await reservasPorUsuario(user.id, token);

        res.status(200).json(resultado);

    } catch (error) {
        console.error('Error:', error.message);
        res.status(400).json({ mensaje: error.message });
    }
});

// Obtener reservas de una publicación
reservas.get('/publicacion/:publicacionId', async (req, res) => {
    try {
        const { user, token } = await obtenerUsuario(req);

        const resultado = await reservasPorPublicacion(
            req.params.publicacionId,
            token
        );

        const propias = resultado.filter(
            reserva => reserva.usuario_id === user.id
        );

        res.status(200).json(propias);

    } catch (error) {
        console.error('Error:', error.message);
        res.status(400).json({ mensaje: error.message });
    }
});

export default reservas;

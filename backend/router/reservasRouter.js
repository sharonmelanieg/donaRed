
import express from 'express';

import { supabase, crearClienteUsuario } from '../config/supabase.js';


import {reservasPorUsuario,reservasRecibidas,crearReserva,actualizarEstadoDeReserva} from '../baseDeDatos/reservasBaseDeDatos.js';
import {obtenerMensajes,enviarMensaje} from '../baseDeDatos/mensajesBaseDeDatos.js';

const programaDeReservas = express.Router();

// Verificar sesión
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

programaDeReservas.use((req, res, next) => {
    console.log(`📦 Reservas → ${req.method} ${req.url}`);
    next();
});

// Obtener las reservas que hizo el usuario
programaDeReservas.get('/usuarios/:usuarioId', async (req, res) => {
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
        console.error('Error al obtener reservas:', error.message);
        res.status(401).json({ mensaje: error.message });
    }
});

// Obtener solicitudes recibidas en las publicaciones propias
programaDeReservas.get('/recibidas', async (req, res) => {
    try {
        const { user, token } = await obtenerUsuario(req);

        const resultado = await reservasRecibidas(user.id, token);

        res.status(200).json(resultado);

    } catch (error) {
        console.error('Error al obtener solicitudes:', error.message);
        res.status(400).json({ mensaje: error.message });
    }
});

// Crear una reserva
programaDeReservas.post('/crearReserva', async (req, res) => {
    try {
        const authorization = req.headers.authorization || '';

        if (!authorization.startsWith('Bearer ')) {
            return res.status(401).json({
                mensaje: 'No se recibió el token de autenticación'
            });
        }

        const token = authorization.substring(7).trim();

        const { data: { user }, error } =
            await supabase.auth.getUser(token);

        if (error || !user) {
            return res.status(401).json({
                mensaje: 'La sesión es inválida o expiró'
            });
        }

        const { publicacionId } = req.body;

        if (!publicacionId) {
            return res.status(400).json({
                mensaje: 'Debés indicar la publicación'
            });
        }

        const nuevaReserva = await crearReserva(
            publicacionId,
            user.id,
            token
        );

        res.status(201).json({
            mensaje: 'Solicitud de reserva creada correctamente',
            reserva: nuevaReserva
        });

    } catch (error) {
        console.error('Error al crear reserva:', error.message);

        res.status(400).json({
            mensaje: error.message
        });
    }
});

// Aceptar, rechazar, cancelar o completar una reserva
programaDeReservas.patch('/:id/estado', async (req, res) => {
    try {
        const { user, token } = await obtenerUsuario(req);
        const { estado } = req.body;

        if (!estado) {
            return res.status(400).json({
                mensaje: 'Debés indicar el nuevo estado'
            });
        }

        const reserva = await actualizarEstadoDeReserva(
            req.params.id,
            estado,
            user.id,
            token
        );

        res.status(200).json({
            mensaje: 'Reserva actualizada correctamente',
            reserva
        });

    } catch (error) {
        console.error('Error al modificar reserva:', error.message);
        res.status(400).json({ mensaje: error.message });
    }
});
programaDeReservas.delete('/:id', async (req, res) => {
    try {
        const { user, token } = await obtenerUsuario(req);
        const clienteUsuario = crearClienteUsuario(token);

        const { data: reserva, error: errorConsulta } =
            await clienteUsuario
                .from('reservas')
                .select('id, usuario_id, estado')
                .eq('id', req.params.id)
                .single();

        if (errorConsulta || !reserva) {
            return res.status(404).json({
                mensaje: 'No se encontró la reserva.'
            });
        }

        if (reserva.usuario_id !== user.id) {
            return res.status(403).json({
                mensaje: 'Solo podés eliminar tus propias reservas.'
            });
        }

        if (!['cancelada', 'rechazada'].includes(reserva.estado)) {
            return res.status(400).json({
                mensaje: 'Solo podés eliminar reservas canceladas o rechazadas.'
            });
        }

        const { error: errorEliminar } = await clienteUsuario
            .from('reservas')
            .delete()
            .eq('id', req.params.id);

        if (errorEliminar) throw errorEliminar;

        res.status(200).json({
            mensaje: 'Reserva eliminada correctamente.'
        });

    } catch (error) {
        console.error('Error al eliminar reserva:', error.message);
        res.status(400).json({
            mensaje: error.message
        });
    }
});


 // Obtener mensajes de una reserva
programaDeReservas.get('/:id/mensajes', async (req, res) => {
    try {
        const { user, token } = await obtenerUsuario(req);

        const mensajes = await obtenerMensajes(
            req.params.id,
            user.id,
            token
        );

        res.status(200).json({ mensajes });

    } catch (error) {
        console.error('Error al obtener mensajes:', error.message);

        res.status(400).json({
            mensaje: error.message
        });
    }
});

// Enviar mensaje en una reserva
programaDeReservas.post('/:id/mensajes', async (req, res) => {
    try {
        const { user, token } = await obtenerUsuario(req);
        const { contenido } = req.body;

        console.log('--- DEBUG MENSAJES ---');
        console.log('Reserva:', req.params.id);
        console.log('Usuario autenticado:', user.id);
        console.log('Email:', user.email);
        console.log('Token recibido:', Boolean(token));

        const mensaje = await enviarMensaje(
            req.params.id,
            user.id,
            contenido,
            token
        );

        console.log('Mensaje creado:', mensaje);

        res.status(201).json({
            mensaje: 'Mensaje enviado correctamente.',
            nuevoMensaje: mensaje
        });

    } catch (error) {
        console.error('Error al enviar mensaje:', error);
        res.status(400).json({
            mensaje: error.message
        });
    }
});

export default programaDeReservas;

import express from 'express';
import { donaciones } from '../data/publicaciones.js';
import { users } from '../data/users.js';
import {reservasProductos} from '../data/reservas.js';
import {estadosPermitidos} from '../data/reservas.js';
import {reservas,reservasPorId,reservasPorUsuario,reservasPorPublicacion,crearReserva,actualizarEstadoDeReserva,eliminarReserva } from '../baseDeDatos/reservasBaseDeDatos.js';
const programaDeReservas = express.Router();


programaDeReservas.use((req, res, next) => {
    console.log(`📦 Middleware → ${req.method} ${req.url}`);
    next(); 
});

programaDeReservas.get('/', async(req, res) => {
    try {
        const todasLasReservas = await reservas();

        res.status(200).json(todasLasReservas);
    } catch (error) {
        console.error("Error:", error.message);
        res.status(500).json({mensaje: "Error al obtener todas las reservas"});
    }
});


programaDeReservas.get('/:id', async(req, res) => {
     try {
        const reserva= await reservasPorId(req.params.id);
        res.status(200).json({ reserva});
    } catch (error) {
        console.error("Error:", error.message);

        res.status(404).json({mensaje: "Reserva no encontrada"});
        
    };
});
programaDeReservas.get('/usuarios/:usuarioId', async(req, res) => {
    try {
        const reserva=await reservasPorUsuario(req.params.usuarioId)
        res.status(200).json(reserva)
        
    } catch (error) {
         console.error("Error:", error.message);
        res.status(500).json({mensaje: "Error al obtener todos las reservas de ese usuario"});
    }
});


programaDeReservas.get('/publicaciones/:publicacionId', async(req, res) => {
      try {
        const reserva=await reservasPorPublicacion(req.params.usuarioId)
        res.status(200).json(reserva)
        
    } catch (error) {
         console.error("Error:", error.message);
        res.status(500).json({mensaje: "Error al obtener todos la reserva de esa publicacion"});
    }

});


programaDeReservas.post('/crearReserva', async(req, res) => {
    try {
        const { usuarioId, publicacionId } = req.body;

        if (!usuarioId || !publicacionId) {
            return res.status(400).json({
                mensaje: "Debes indicar el usuario y la publicación"
            });
        }

        const nuevaReserva = await crearReserva({
            usuario_id: usuarioId,
            publicacion_id: publicacionId,
            estado: "pendiente",
            "fecha de reserva": new Date().toISOString()
        });

        res.status(201).json({
            mensaje: "Reserva creada correctamente",
            reserva: nuevaReserva
        });

    } catch (error) {
        console.error("Error:", error.message);

        res.status(400).json({mensaje: error.message});
    }
})

programaDeReservas.patch('/:id', async(req, res) => {
     try {
        const { estado } = req.body;

        if (!estado) {
            return res.status(400).json({
                mensaje: "Debes indicar el estado de la reserva"
            });
        }

        const reserva = await actualizarEstadoDeReserva(req.params.id,estado);
        res.status(200).json({mensaje: "Reserva modificada correctamente",reserva});

    } catch (error) {
        console.error("Error:", error.message);

        res.status(400).json({
            mensaje: error.message
        });
    }
})

programaDeReservas.delete('/:id', async(req, res)=>{
   try {
        const eliminada = await eliminarReserva(req.params.id);
        res.status(200).json({
            mensaje: "Reserva eliminada correctamente",
            reserva: eliminada
        });

    } catch (error) {
        console.error("Error:", error.message);

        res.status(400).json({
            mensaje: error.message
        });
    }

})


export default reservas;
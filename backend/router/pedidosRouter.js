
import express from 'express';
import {reservasProductos } from "'../data/pedidos.js'";
import { crearReserva, reservasPorId, reservasPorPublicacion, reservasPorUsuario, actualizarEstadoDeReserva, modificarReserva, eliminarReserva} from '../baseDeDatos/reservasBaseDeDatos';

const reservas = express.Router();

reservas.use((req, res, next) => {
    console.log(`📦 Middleware → ${req.method} ${req.url}`);
    next();
});


reservas.get('/', async(req, res) => {
    try {
        const reservas= await reservasProductos();
        res.status(201).json({ reservas});
    } catch (error) {
        console.error("Error:", error.message);
        res.status(500).json({mensaje: "Error al obtener todos las reservas"});
    }
 })




// POST: Crear una nueva reserva
reservas.post('/', async(req, res) => {
    try {
        const { usuarioId, publicacionId } = req.body;
        if (!usuarioId || !publicacionId) {
        return res.status(400).json({
            mensaje: "Debes indicar el usuario y la publicación"
        }) };

        const crearReserva=await crearReserva({usuarioId,publicacionId,estado: "pendiente"});
        res.status(201).json({
            mensaje: "Reserva creada correctamente",
            reserva: crearReserva
        });
         }
    catch (error) {
        console.error("Error:", error.message);
        res.status(500).json({mensaje: "Error al crear la reserva"});
    }     
});

reservas.get('/:id', async(req, res) => {
    try {
        const id=req.params.id;
        const reservaId= await reservasPorId(id);
        res.status(201).json(reservaId);   
         }
    catch (error) {
        console.error("Error:", error.message);
        res.status(500).json({mensaje: "Error al obtener la reserva de ese ID"});
    }   
     })

reservas.get('/usuario/:usuarioId', async(req, res) => {
    try {
        const usuarioId=req.params.usuarioId;
        const reservasUsuario= await reservasPorUsuario(usuarioId);
        res.status(201).json(reservasUsuario);   
         }
    catch (error) {
        console.error("Error:", error.message);
        res.status(500).json({mensaje: "Error al obtener las reservas de ese usuario"});
    }   
     })
reservas.get('/publicacion/:publicacionId', async(req, res) => {
    try {
        const publicacionId=req.params.publicacionId;
        const reservasPublicacion= await reservasPorPublicacion(publicacionId);
        res.status(201).json(reservasPublicacion);   
         }
    catch (error) {
        console.error("Error:", error.message);
        res.status(500).json({mensaje: "Error al obtener las reservas de esa publicación"});
    }   
     })
// PATCH: Modificar una reserva
reservas.patch('/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const { estado } = req.body;
        if (!estadosPermitidos.includes(estado)) {
        return res.status(400).json({
            mensaje: "Estado no válido",
            estadosPermitidos
            });
        }

        const actualizar = await actualizarReserva(id, { estado });
        res.json({
            mensaje: "Reserva modificada correctamente",
            reserva: actualizar
        });

         }
    catch (error) {
        console.error("Error:", error.message);
        res.status(500).json({mensaje: "Error al modificar la reserva"});
    }
    

    })
reservas.delete('/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const eliminar = await eliminarReserva(id);
        res.json({
            mensaje: "Reserva eliminada correctamente",
            reserva: eliminar
        });
    } catch (error) {
        console.error("Error:", error.message);
        res.status(500).json({mensaje: "Error al eliminar la reserva"});
    }   })

    
    

    

export default reservas

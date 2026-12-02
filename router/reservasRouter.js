import express from 'express';
import { donaciones } from '../data/publicaciones.js';
import { users } from '../data/users.js';
import {reservasProductos} from '../data/reservas.js';
import {estadosPermitidos} from '../data/reservas.js';
import { modificarReserva, reservasPorPublicacion, reservasPorUsuario } from '../baseDeDatos/reservasBaseDeDatos.js';
const reservas = express.Router();


reservas.use((req, res, next) => {
    console.log(`📦 Middleware → ${req.method} ${req.url}`);
    next(); 
});

reservas.get('/', (req, res) => {
    res.send(reservasProductos);
});


reservas.get('/:id', async(req, res) => {
     try {
        const reserva= await reservas();
        res.status(201).json({ reserva});
    } catch (error) {
        console.error("Error:", error.message);

        res.status(500).json({mensaje: "Error al obtener todos las reservas"});
        
    };
});
//aca lo que hago es mostrar todas las reservas de un usuario en particular por id
reservas.get('/usuarios/:usuarioId', async(req, res) => {
    try {
        const reserva=await reservasPorUsuario(req.params.usuarioId)
        res.status(200).json(publicacion)
        
    } catch (error) {
         console.error("Error:", error.message);
        res.status(500).json({mensaje: "Error al obtener todos las reservas de ese usuario"});
    }
});


reservas.get('/publicaciones/:publicacionId', async(req, res) => {
      try {
        const reserva=await reservasPorPublicacion(req.params.usuarioId)
        res.status(200).json(publicacion)
        
    } catch (error) {
         console.error("Error:", error.message);
        res.status(500).json({mensaje: "Error al obtener todos la reserva de esa publicacion"});
    }

});
//aca hago un post para crear una reserva, primero verifico que el usuario y la publicacion existan, 
// luego verifico que el usuario no sea el mismo que creo la publicacion y
//  que la publicacion este disponible para reservar
// y cuando se cumplen todas las condiciones creo la reserva y la agrego al array de reservasProductos

reservas.post('/crearReserva', async(req, res) => {
        try {
            const { usuarioId, publicacionId, estado} = req.body;
            if (!usuarioId || !publicacionId || !estado) {
                return res.status(400).json({
                    mensaje: "Debes completar el título, descripción, categoría y ubicación"
                });
            }
            
        } catch (error) {
            
        }
})

reservas.patch('/:id', async(req, res) => {
     try {
      const id=req.params.id;
      const camposPermitidos=Object.keys(req.body)
      const modificacion=await modificarReserva(id, camposPermitidos)
       if (camposRecibidos.length === 0 || camposRecibidos.some(campo =>!camposPermitidos.includes(campo))) 
        {
            return res.status(400).json({
                mensaje: "No enviaste campos válidos para modificar"
            });
        }

        const reserva = await modificarReserva(req.params.id,req.body);
        res.status(200).json({
            mensaje: "Publicación modificada correctamente",
            publicacion
        });

    } catch (error) {
        res.status(400).json({
            mensaje: error.message
        });
    }
})

reservas.delete('/:id', async(req, res)=>{
    try {
        
    } catch (error) {
        
    }

})


export default reservas;
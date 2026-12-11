import express from 'express';
import { supabase, crearClienteUsuario } from '../config/supabase.js';
import { publicacion,publicacionesPorId,publicacionPorUsuario,publicacionDisponibles,publicacionReservada,publicacionCategoria,modificarPublicacion,eliminarPublicacion,crearPublicacion} from "../baseDeDatos/publicacionesBaseDeDatos.js";
const publicacionRouter = express.Router();



publicacionRouter.use((req, res, next) => {
    console.log(`📦 Middleware → ${req.method} ${req.url}`);
    next();
});


publicacionRouter.get('/', async(req, res) => {
    try {
        const publicaciones= await publicacion();
        res.status(201).json({ publicaciones});
    } catch (error) {
        console.error("Error:", error.message);

        res.status(500).json({mensaje: "Error al obtener todos las publicaciones"});
        
    };
});
publicacionRouter.get('/disponibles', async (req, res) => {
    try {
        const publicaciones = await publicacionDisponibles();
        res.status(200).json({ publicaciones });
    } catch (error) {
        console.error("Error:", error.message);
        res.status(500).json({
            mensaje: "Error al obtener las publicaciones disponibles"
        });
    }
});
publicacionRouter.get('/reservadas', async(req, res) => {
    try {
        const reservada= await publicacionReservada();
        res.status(201).json({ reservada});  
    } catch (error) {
        console.error("Error:", error.message);
        res.status(500).json({mensaje: "Error al obtener todos las publicaciones disponibles"});
    }
});


publicacionRouter.get('/usuario/:usuarioId', async(req, res) => {
    try {
        const publicacion=await publicacionPorUsuario(req.params.usuarioId)
        res.status(200).json(publicacion)
        
    } catch (error) {
         console.error("Error:", error.message);
        res.status(500).json({mensaje: "Error al obtener todos las publicaciones de ese usuario"});
    }
});
publicacionRouter.get('/categoria/:categoria', async(req, res) => {
    try {
        const publicacionesCategoria = await publicacionCategoria(req.params.categoria);
        res.status(201).json({ publicacionesCategoria});
    } catch (error) {
        console.error("Error:", error.message);
        res.status(500).json({mensaje: "Error al obtener todos las publicaciones de esa categoria"});
    }
});
publicacionRouter.get('/:id', async(req, res) => {
    try {
        const publicacionId= await publicacionesPorId(req.params.id);
        res.status(200).json(publicacionId);

    } catch (error) {
         console.error("Error:", error.message);
        res.status(404).json({mensaje: "Error al obtener la publicacion de ese ID"});
    }
});

publicacionRouter.post('/', async (req, res) => {
    try {
        const authorization = req.headers.authorization || '';

        if (!authorization.startsWith('Bearer ')) {
            return res.status(401).json({
                mensaje: 'Tenés que iniciar sesión para publicar'
            });
        }

        const token = authorization.substring(7).trim();

        const { data: { user }, error: errorAuth } =
            await supabase.auth.getUser(token);

        if (errorAuth || !user) {
            return res.status(401).json({
                mensaje: 'Tu sesión no es válida'
            });
        }

        const { titulo, categoria, descripcion, ubicacion, imagen } = req.body;

        if (!titulo || !categoria || !descripcion || !ubicacion) {
            return res.status(400).json({
                mensaje: 'Completá todos los campos obligatorios'
            });
        }

        const nuevaPublicacion = await crearPublicacion({
            titulo,
            categoria,
            descripcion,
            ubicacion,
            imagen: imagen || null,
            usuario_id: user.id,
            estado: 'disponible'
        }, token);

        res.status(201).json({
            mensaje: 'Donación publicada correctamente',
            publicacion: nuevaPublicacion
        });

    } catch (error) {
        console.error('Error al crear publicación:', error.message);

        res.status(500).json({
            mensaje: error.message
        });
    }
});
    
publicacionRouter.patch('/:id', async (req, res) => {
    try {
        const authorization = req.headers.authorization || '';

        if (!authorization.startsWith('Bearer ')) {
            return res.status(401).json({
                mensaje: 'Tenés que iniciar sesión para editar'
            });
        }

        const token = authorization.substring(7).trim();

        const { data: { user }, error: errorAuth } =
            await supabase.auth.getUser(token);

        if (errorAuth || !user) {
            return res.status(401).json({
                mensaje: 'Tu sesión no es válida'
            });
        }

        const camposPermitidos = [
            'titulo',
            'descripcion',
            'categoria',
            'imagen',
            'ubicacion'
        ];

        const camposRecibidos = Object.keys(req.body);

        if (
            camposRecibidos.length === 0 ||
            camposRecibidos.some(campo => !camposPermitidos.includes(campo))
        ) {
            return res.status(400).json({
                mensaje: 'No enviaste campos válidos para modificar'
            });
        }

        const clienteUsuario = crearClienteUsuario(token);

        const { data, error } = await clienteUsuario
            .from('publicaciones')
            .update(req.body)
            .eq('id', req.params.id)
            .eq('usuario_id', user.id)
            .select()
            .single();

        if (error) {
            throw error;
        }

        res.status(200).json({
            mensaje: 'Publicación modificada correctamente',
            publicacion: data
        });

    } catch (error) {
        console.error('Error al modificar publicación:', error.message);

        res.status(400).json({
            mensaje: 'No se pudo modificar la publicación. Verificá que sea tuya.'
        });
    }
});


publicacionRouter.delete('/:id', async (req, res) => {
    try {
        const authorization = req.headers.authorization || '';

        if (!authorization.startsWith('Bearer ')) {
            return res.status(401).json({
                mensaje: 'Tenés que iniciar sesión para eliminar'
            });
        }

        const token = authorization.substring(7).trim();

        const { data: { user }, error: errorAuth } =
            await supabase.auth.getUser(token);

        if (errorAuth || !user) {
            return res.status(401).json({
                mensaje: 'Tu sesión no es válida'
            });
        }

        const clienteUsuario = crearClienteUsuario(token);

        const { data, error } = await clienteUsuario
            .from('publicaciones')
            .delete()
            .eq('id', req.params.id)
            .eq('usuario_id', user.id)
            .select()
            .single();

        if (error) throw error;

        res.status(200).json({
            mensaje: 'Publicación eliminada correctamente',
            publicacion: data
        });

    } catch (error) {
        console.error('Error al eliminar publicación:', error.message);

        res.status(400).json({
            mensaje: 'No se pudo eliminar la publicación. Verificá que sea tuya o que no tenga reservas asociadas.'
        });
    }
});

export default publicacionRouter;




import express from 'express';
import {registrarUsuarios} from "../baseDeDatos/registrarUsuarioBaseDeDatos.js";
import { supabase, crearClienteUsuario } from '../config/supabase.js';
import {iniciarSesion} from "../baseDeDatos/loginUsuarios.js";
import {todosLosUsuarios, modificarUsuario, eliminarUsuario} from "../baseDeDatos/usuariosBaseDeDatos.js";
const userRouter = express.Router();


userRouter.use((req, res, next) => {
    console.log(`📦 Middleware → ${req.method} ${req.url}`);
    next(); 
});




userRouter.get('/:id', async (req, res) => {
    try {
        const authorization = req.headers.authorization || '';

        if (!authorization.startsWith('Bearer ')) {
            return res.status(401).json({
                mensaje: 'No se recibió el token'
            });
        }

        const token = authorization.substring(7).trim();

        const { data: { user }, error: errorAuth } =
            await supabase.auth.getUser(token);

        if (errorAuth || !user || user.id !== req.params.id) {
            return res.status(401).json({
                mensaje: 'Sesión inválida'
            });
        }

        const clienteUsuario = crearClienteUsuario(token);

        const { data, error } = await clienteUsuario
            .from('usuarios')
            .select('id, nombre, email')
            .eq('id', user.id)
            .single();

        if (error) throw error;

        res.status(200).json(data);

    } catch (error) {
        console.error('Error al obtener perfil:', error.message);

        res.status(500).json({
            mensaje: 'No se pudo obtener el perfil'
        });
    }
});


userRouter.patch('/:id', async(req, res) => {
    try {
        const id = req.params.id;
        const modificaUsuario = await modificarUsuario(id, req.body);

        res.status(200).json({
            mensaje: "Usuario modificado correctamente",
            usuario: modificaUsuario
        });
    } catch (error) {
        console.error("Error:", error.message);
        res.status(400).json({mensaje: error.message});
    }
});
userRouter.post('/registrarse', async (req, res) => {
     try {
        const { nombre, email, password } = req.body;

        if (!nombre || !email || !password) {
            return res.status(400).json({mensaje: "Debes completar todos los campos"});
        }

        const nuevoUsuario = await registrarUsuarios(nombre,email,password);

        res.status(201).json({
            mensaje: "Usuario registrado correctamente",
            usuario: nuevoUsuario
        });

    } catch (error) {

        console.error("Error:", error.message);

        res.status(400).json({mensaje: error.message});
    }
});

userRouter.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
         if (!email || !password) {
            return res.status(400).json({mensaje: "Debes completar los campos"});
        }
         const data = await iniciarSesion(email, password);
         res.status(200).json({
            mensaje: "Inicio de sesión exitoso",
            usuario: data.user,
            token: data.session?.access_token
        });
    } catch (error) {
        console.error("Error:", error.message);
        res.status(400).json({mensaje: error.message});
        
    }

});


userRouter.delete('/login/:id', async (req, res) => {
   try {
    const id= req.params.id;
    const eliminar= await eliminarUsuario(id);
    res.status(200).json({ 
        mensaje: "Usuario eliminado correctamente",
        eliminar
    });
   } catch (error) {
    console.error("Error:", error.message);
    res.status(400).json({mensaje: error.message});
   }
    
})


export default userRouter;
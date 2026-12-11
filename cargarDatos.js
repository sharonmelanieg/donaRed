
import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';


const supabaseUrl = process.env.SUPABASE_URL;
const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;

if (!supabaseUrl || !supabaseSecretKey) {
    throw new Error(
        'Faltan SUPABASE_URL o SUPABASE_SECRET_KEY en el archivo .env'
    );
}

const supabase = createClient(
    supabaseUrl,
    supabaseSecretKey,
    {
        auth: {
            autoRefreshToken: false,
            persistSession: false
        }
    }
);

// ========================================
// 2. CONFIGURACIÓN DE LOS DATOS
// ========================================

const PASSWORD = 'DonaRed2026!';

const usuarios = Array.from({ length: 20 }, (_, i) => ({
    nombre: `Usuario Demo ${i + 1}`,
    email: `usuario${i + 1}@donared.test`,
    password: PASSWORD
}));

const publicaciones = [
    ['Campera de invierno', 'Ropa y calzado', 'Campera usada en buen estado.', 'Palermo, CABA'],
    ['Zapatillas deportivas', 'Ropa y calzado', 'Zapatillas para uso diario.', 'Belgrano, CABA'],
    ['Libro de programación', 'Libros y utiles', 'Libro introductorio de programación.', 'Caballito, CABA'],
    ['Cuadernos universitarios', 'Libros y utiles', 'Cuadernos con hojas disponibles.', 'Almagro, CABA'],
    ['Lámpara de escritorio', 'Hogar', 'Lámpara funcional.', 'Flores, CABA'],
    ['Juego de platos', 'Hogar', 'Juego de platos en buen estado.', 'Villa Crespo, CABA'],
    ['Teclado USB', 'Electrónica', 'Teclado USB funcional.', 'Recoleta, CABA'],
    ['Mouse inalámbrico', 'Electrónica', 'Mouse inalámbrico usado.', 'Boedo, CABA'],
    ['Muñeco de peluche', 'Juguetes', 'Peluche limpio.', 'Liniers, CABA'],
    ['Juego de bloques', 'Juguetes', 'Bloques de construcción.', 'Mataderos, CABA'],
    ['Pelota de fútbol', 'Deportes', 'Pelota para practicar fútbol.', 'Villa Urquiza, CABA'],
    ['Mancuernas pequeñas', 'Deportes', 'Par de mancuernas usadas.', 'Núñez, CABA'],
    ['Neceser', 'Higiene y cuidado personal', 'Neceser para artículos personales.', 'San Telmo, CABA'],
    ['Organizador de baño', 'Higiene y cuidado personal', 'Organizador plástico.', 'Monserrat, CABA'],
    ['Mochila escolar', 'Otros', 'Mochila usada en buen estado.', 'Once, CABA'],
    ['Botella reutilizable', 'Otros', 'Botella reutilizable de agua.', 'Constitución, CABA'],
    ['Buzo de algodón', 'Ropa y calzado', 'Buzo usado en buen estado.', 'Chacarita, CABA'],
    ['Diccionario español', 'Libros y utiles', 'Diccionario para estudiantes.', 'Villa Devoto, CABA'],
    ['Reloj despertador', 'Hogar', 'Reloj despertador funcional.', 'Villa del Parque, CABA'],
    ['Auriculares con cable', 'Electrónica', 'Auriculares funcionando.', 'Parque Chacabuco, CABA']
];

// ========================================
// 3. BUSCAR USUARIOS EXISTENTES EN AUTH
// ========================================

async function obtenerUsuariosAuth() {
    const usuariosAuth = [];
    let pagina = 1;
    const porPagina = 100;

    while (true) {
        const { data, error } =
            await supabase.auth.admin.listUsers({
                page: pagina,
                perPage: porPagina
            });

        if (error) throw error;

        usuariosAuth.push(...data.users);

        if (data.users.length < porPagina) {
            break;
        }

        pagina++;
    }

    return usuariosAuth;
}

// ========================================
// 4. CREAR O REUTILIZAR USUARIOS
// ========================================

async function crearUsuarios() {
    console.log('\n--- CREANDO USUARIOS ---');

    const usuariosAuth = await obtenerUsuariosAuth();

    const mapaUsuarios = new Map(
        usuariosAuth.map(usuario => [usuario.email, usuario])
    );

    const usuariosCreados = [];

    for (const usuario of usuarios) {
        let usuarioAuth = mapaUsuarios.get(usuario.email);

        // Si no existe, crearlo en Supabase Auth
        if (!usuarioAuth) {
            const { data, error } =
                await supabase.auth.admin.createUser({
                    email: usuario.email,
                    password: usuario.password,
                    email_confirm: true
                });

            if (error) throw error;

            usuarioAuth = data.user;

            console.log(`Usuario creado: ${usuario.email}`);
        } else {
            console.log(`Usuario existente: ${usuario.email}`);
        }

        // Guardar o actualizar el perfil
        const { error: errorPerfil } = await supabase
            .from('usuarios')
            .upsert({
                id: usuarioAuth.id,
                nombre: usuario.nombre,
                email: usuario.email
            }, {
                onConflict: 'id'
            });

        if (errorPerfil) throw errorPerfil;

        usuariosCreados.push({
            ...usuario,
            id: usuarioAuth.id
        });
    }

    return usuariosCreados;
}

// ========================================
// 5. CREAR O REUTILIZAR PUBLICACIONES
// ========================================

async function crearPublicaciones(usuariosCreados) {
    console.log('\n--- CREANDO PUBLICACIONES ---');

    const publicacionesCreadas = [];

    for (let i = 0; i < usuariosCreados.length; i++) {
        const usuario = usuariosCreados[i];

        const [
            titulo,
            categoria,
            descripcion,
            ubicacion
        ] = publicaciones[i];

        // Comprobar si ya existe esa publicación
        const { data: existentes, error: errorBusqueda } =
            await supabase
                .from('publicaciones')
                .select('id')
                .eq('usuario_id', usuario.id)
                .eq('titulo', titulo)
                .limit(1);

        if (errorBusqueda) throw errorBusqueda;

        let publicacion;

        if (existentes.length > 0) {
            publicacion = existentes[0];

            console.log(`Publicación existente: ${titulo}`);
        } else {
            const { data, error } = await supabase
                .from('publicaciones')
                .insert({
                    titulo,
                    categoria,
                    descripcion,
                    ubicacion,
                    estado: 'disponible',
                    usuario_id: usuario.id
                })
                .select('id')
                .single();

            if (error) throw error;

            publicacion = data;

            console.log(`Publicación creada: ${titulo}`);
        }

        publicacionesCreadas.push(publicacion.id);
    }

    return publicacionesCreadas;
}

// ========================================
// 6. CREAR O REUTILIZAR RESERVAS
// ========================================

async function crearReservas(usuariosCreados, publicacionesCreadas) {
    console.log('\n--- CREANDO RESERVAS ---');

    for (let i = 0; i < usuariosCreados.length; i++) {
        const usuario = usuariosCreados[i];

        // Cada usuario reserva la publicación siguiente
        const siguientePublicacion =
            publicacionesCreadas[(i + 1) % publicacionesCreadas.length];

        // Comprobar si ya existe la reserva
        const { data: existentes, error: errorBusqueda } =
            await supabase
                .from('reservas')
                .select('id')
                .eq('usuario_id', usuario.id)
                .eq('publicacion_id', siguientePublicacion)
                .limit(1);

        if (errorBusqueda) throw errorBusqueda;

        if (existentes.length > 0) {
            console.log(`Reserva existente: ${usuario.email}`);
            continue;
        }

        const { error } = await supabase
            .from('reservas')
            .insert({
                usuario_id: usuario.id,
                publicacion_id: siguientePublicacion,
                estado: 'pendiente'
            });

        if (error) throw error;

        console.log(`Reserva creada por: ${usuario.email}`);
    }
}



async function cargarDatos() {
    try {
        console.log('================================');
        console.log('COMENZANDO CARGA DE DONARED');
        console.log('================================');

        // Crear usuarios y perfiles
        const usuariosCreados = await crearUsuarios();

        // Crear publicaciones
        const publicacionesCreadas =
            await crearPublicaciones(usuariosCreados);

        // Crear reservas
        await crearReservas(
            usuariosCreados,
            publicacionesCreadas
        );

        console.log('\n================================');
        console.log('¡CARGA FINALIZADA CORRECTAMENTE!');
        console.log('================================');

        console.log(`Usuarios: ${usuariosCreados.length}`);
        console.log(`Publicaciones: ${publicacionesCreadas.length}`);
        console.log(`Reservas: ${usuariosCreados.length}`);

    } catch (error) {
        console.error('\nERROR DURANTE LA CARGA:');
        console.error(error.message);
    }
}

cargarDatos();

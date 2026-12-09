
import supabase from './config/supabase.js';

async function probarConexion() {
    try {
        const { data, error } = await supabase
            .from('publicaciones')
            .select('*');

        if (error) {
            console.log('Error al conectar:', error.message);
            return;
        }

        console.log('¡Consulta exitosa a Supabase!');
        console.log(data);

    } catch (error) {
        console.log('Error inesperado:', error.message);
    }
}

probarConexion();

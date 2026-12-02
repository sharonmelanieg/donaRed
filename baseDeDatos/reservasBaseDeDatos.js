import supabase from '../config/supabase.js'
import { estadosPermitidos } from '../data/reservas.js';

export async function reservas() {
     const { data, error } = await supabase
        .from('reserva')
        .select('*');

    if (error) {
        throw error;
    }

    return data;
}

export async function crearReserva(reserva) {
    const { data, error } = await supabase
        .from('reservas')
        .insert(reserva)
        .select()
        .single();

    if (error) throw error;

    return data;
}


export async function reservasPorId(id) {
    const { data, error } = await supabase
        .from('reservas')
        .select()
        .eq('id', id)
        .single()

    if (error) throw error;

    return data;
}

export async function reservasPorUsuario(usuarioId) {

    const { data, error } = await supabase
        .from('reservas')
        .select('*')
        .eq('usuario_id', usuarioId);

    if (error) throw error;

    return data;
}

export async function reservasPorPublicacion(publicacionId) {
const { data, error } = await supabase
        .from('reservas')
        .select('*')
        .eq('publicacion_id', publicacionId)
        .single()

    if (error) throw error;

    return data;
    
}


export async function actualizarEstadoDeReserva(id, estado) {
    const { data, error } = await supabase
        .from('reservas')
        .update({ estadosPermitidos })
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;

    return data;
}
export async function eliminarReserva(id) {
     const { data, error } = await supabase
            .from('reservas')
            .delete()
            .eq('id', id)
            .select()
            .single();
    
        if (error) throw error;
    
        return data;
    
}

export async function modificarReserva(id, datos) {
     const { data, error } = await supabase
        .from('reserva')
        .update(datos)
        .eq('id', id)
        .select()
        .single();
    if (error) {
        throw error;
    }

    return data;
        

}

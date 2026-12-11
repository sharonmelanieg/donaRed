
import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

// Cliente general
export const supabase = createClient(
    supabaseUrl,
    supabaseKey
);

// Cliente para operaciones con la sesión del usuario
export function crearClienteUsuario(token) {
    return createClient(
        supabaseUrl,
        supabaseKey,
        {
            global: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        }
    );
}

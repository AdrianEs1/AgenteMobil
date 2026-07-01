import { supabase } from "./supabaseClient";

export async function getAuthToken(): Promise<string> {
    // Intenta obtener la sesión vigente
    const { data, error } = await supabase.auth.getSession();
    
    if (error || !data.session) {
        throw new Error("No se encontró una sesión activa");
    }

    // Si el token está próximo a expirar (menos de 60 segundos), forzamos refresh
    const expiresAt = data.session.expires_at ?? 0;
    const now = Math.floor(Date.now() / 1000);
    const isExpiringSoon = expiresAt - now < 60;

    if (isExpiringSoon) {
        const { data: refreshed, error: refreshError } = await supabase.auth.refreshSession();
        
        if (refreshError || !refreshed.session) {
            throw new Error("Sesión expirada. Por favor inicia sesión nuevamente.");
        }

        return refreshed.session.access_token;
    }

    return data.session.access_token;
}



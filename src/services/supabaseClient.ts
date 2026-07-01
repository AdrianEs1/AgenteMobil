import { createClient } from '@supabase/supabase-js';
import  AsyncStorage  from '@react-native-async-storage/async-storage';

const SUPABASE_URL ='https://yrvcpzbuamazhogcybah.supabase.co';
const SUPABASE_ANON_KEY ='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlydmNwemJ1YW1hemhvZ2N5YmFoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIwNjQxNjIsImV4cCI6MjA5NzY0MDE2Mn0.qdFjsqsaDelw1bOzKF-ihDKvMfBo2UDDz1XpPhICV94';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
        storage: AsyncStorage, //usa almacenamiento del celular
        autoRefreshToken: true, //refresca el token en segundo plano antes de vencer
        persistSession: true,   //mantiene la sesión viva al cerrar la app
        detectSessionInUrl: false, //evita interferencias con deep links manuales en App.tsx
    }
});
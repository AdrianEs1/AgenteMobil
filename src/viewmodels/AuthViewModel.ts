// src/viewmodels/AuthViewModel.ts
import { create } from 'zustand';
import { supabase } from '../services/supabaseClient';

interface AuthState {
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string) => Promise<boolean>;
  forgotPassword: (email: string) => Promise<boolean>;
  logout: () => Promise<void>;
  clearError: () => void;
}

const mapAuthError = (message: string) : string => {
  if (message.includes('Invalid login credentials'))
    return 'Correo o contraseña incorrectos.';
  if (message.includes('Email not confirmed'))
    return 'Debes confirmar tu correo antes de iniciar sesión.';
  if (message.includes('User already registered'))
    return 'Este correo ya tiene una cuenta registrada.';
  if (message.includes('Password should be at least'))
    return 'La contraseña debe tener al menos 6 caracteres.';
  if (message.includes('Unable to validate email address'))
    return 'El correo ingresado no es válido.';
  if (message.includes('Email rate limit exceeded'))
    return 'Demasiados intentos. Espera unos minutos.';
  if (message.includes('Token has expired'))
    return 'El enlace ha expirado. Solicita uno nuevo.';
  if (message.includes('Network request failed'))
    return 'Sin conexión. Verifica tu internet.';
  return 'Algo salió mal. Intenta de nuevo.';
};


export const useAuthViewModel = create<AuthState>((set) => ({
  loading: false,
  error: null,

  login: async (email, password) => {
    set({ loading: true, error: null });
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      console.error('❌ Login error:', error.message);
      set({ loading: false, error: mapAuthError(error.message) });
      return false;
    }
    console.log('✅ Login exitoso:', data.user?.email);
    set({ loading: false });
    return true;
  },

  register: async (email, password) => {
    set({ loading: true, error: null });
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) {
      console.error('❌ Register error:', error.message);
      set({ loading: false, error: mapAuthError(error.message) });
      return false;
    }
    console.log('✅ Register exitoso:', data.user?.email);
    set({ loading: false });
    return true;
  }, 

  forgotPassword: async (email) => {
    set({ loading: true, error: null });
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) {
      console.error('❌ ForgotPassword error:', error.message);
      set({ loading: false, error: mapAuthError(error.message)});
      return false;
    }
    console.log('✅ Email de recuperación enviado a:', email);
    set({ loading: false });
    return true;
  },

  logout: async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error('❌ Logout error:', error.message);
      return;
    }
    console.log('✅ Logout exitoso');
  },

  clearError: () => set({ error: null }),
}));
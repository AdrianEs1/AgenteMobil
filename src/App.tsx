/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */
// App.tsx
import './tools';
import React, { useEffect, useState } from 'react';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Linking } from 'react-native';
import { supabase } from './services/supabaseClient';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Vistas
import ChatScreen from './views/ChatScreen';
import LoginScreen from './views/LoginScreen';
import RegisterScreen from './views/RegisterScreen';
import ForgotPasswordScreen from './views/ForgotPasswordScreen';
import EmailConfirmedScreen from './views/EmailConfirmedScreen';
import ResetPasswordScreen from './views/ResetPasswordScreen'; 
import WelcomeScreen from './views/WelcomeScreen';
import SettingsScreen from './views/SettingsScreen';
import UpdateModal from './views/UpdateScreen';

const Stack = createNativeStackNavigator();
export const navigationRef = createNavigationContainerRef<any>();

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [ready, setReady] = useState(false);
  const [emailConfirmed, setEmailConfirmed] = useState(false);
  const [isResettingPassword, setIsResettingPassword] = useState(false); 
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState<boolean | null>(null);

  // Helper para procesar la url del Deep Link
  const handleDeepLink = async (url: string) => {
    if (!url) return;
    console.log('🔗 Procesando Deep link:', url);

    if (url.includes('access_token')) {
      const params = new URLSearchParams(url.split('#')[1]);
      const access_token = params.get('access_token');
      const refresh_token = params.get('refresh_token');
      const type = params.get('type');

      if (access_token && refresh_token) {
        await supabase.auth.setSession({ access_token, refresh_token });
        
        if (type === 'recovery' || url.includes('type=recovery')) {
          setIsResettingPassword(true);
          return;
        }
      }
      
      if (!url.includes('type=recovery')) {
        setEmailConfirmed(true);
        setTimeout(() => setEmailConfirmed(false), 3000);
      }
    }
  };

  useEffect(() => {
    let linkingSub: any;

    // 1. Carga inicial asíncrona
    const loadStorageAndSession = async () => {
      try {
        const onboardingVisto = await AsyncStorage.getItem('@visto_onboarding');
        setHasSeenOnboarding(onboardingVisto === 'true');

        const { data } = await supabase.auth.getSession();
        if (data.session) {
          console.log('⚡ Sesión persistente recuperada para:', data.session.user.email);
          setSession(data.session);
        } else {
          console.log('👤 No hay sesión activa en el disco.');
        }
      } catch (e) {
        console.error("Error inicializando almacenamiento:", e);
      } finally {
        setReady(true);
      }

      // Deep link inicial (si la app estaba cerrada)
      const initialUrl = await Linking.getInitialURL();
      if (initialUrl) handleDeepLink(initialUrl);

      // Deep link activo (mientras la app está abierta)
      linkingSub = Linking.addEventListener('url', async ({ url }) => {
        if (url.includes('agentemobil://auth')) {
          if (url.includes('error=access_denied')) {
            if (navigationRef.isReady()) navigationRef.navigate('Login');
          } else {
            await handleDeepLink(url);
          }
        }
      });
    };

    loadStorageAndSession();

    // 2. 🚀 LISTENER GLOBAL DE SUPABASE (Puesto correctamente en la raíz del useEffect)
    const { data: authListener } = supabase.auth.onAuthStateChange((event, currentSession) => {
      console.log(`🔔 Supabase Auth Evento: ${event}`);
      setSession(currentSession);
      
      if (event === 'PASSWORD_RECOVERY') {
        setIsResettingPassword(true);
      } else if (event === 'SIGNED_OUT') {
        setIsResettingPassword(false);
      }
    });

    // 3. Limpieza limpia y garantizada por React
    return () => {
      if (linkingSub) linkingSub.remove();
      if (authListener?.subscription) authListener.subscription.unsubscribe();
    };
  }, []);

  if (!ready || hasSeenOnboarding === null) return null;

  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!hasSeenOnboarding ? (
          <Stack.Screen name="Welcome">
            {props => <WelcomeScreen {...props} onFinish={() => setHasSeenOnboarding(true)} />}
          </Stack.Screen>
        ) : isResettingPassword ? (
          <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
        ) : emailConfirmed ? (
          <Stack.Screen name="EmailConfirmed" component={EmailConfirmedScreen} />
        ) : session ? (
          <>
            <Stack.Screen name="Chat" component={ChatScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
          </>
        )}
      </Stack.Navigator>

      <UpdateModal/>
    </NavigationContainer>

  );
}
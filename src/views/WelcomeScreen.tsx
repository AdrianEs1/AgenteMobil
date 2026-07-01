// views/WelcomeScreen.tsx
import React from 'react';
import { Text, View, TouchableOpacity, ScrollView, Platform, PermissionsAndroid } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function WelcomeScreen({ onFinish }: { onFinish: () => void }) {

  const requestPermissionsAndFinish = async () => {
    if (Platform.OS === 'android') {
      try {
        console.log('📱 Solicitando permisos del sistema...');
        
        const granted = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.READ_CONTACTS,
          PermissionsAndroid.PERMISSIONS.CALL_PHONE,
          PermissionsAndroid.PERMISSIONS.READ_MEDIA_AUDIO,
        ]);

        console.log('✅ Estado de permisos:', granted);
      } catch (err) {
        console.warn('⚠️ Error al solicitar permisos:', err);
      }
    }

    await AsyncStorage.setItem('@visto_onboarding', 'true');
    onFinish();
  };

  return (
    // 1. Dejamos el ScrollView limpio de alineaciones en su className
    <ScrollView 
      contentContainerStyle={{ flexGrow: 1 }} 
      className="bg-[#121212]"
    >
      {/* 2. 💡 METEMOS ESTE VIEW CONTENEDOR: Aquí sí podemos usar justify-between con NativeWind */}
      <View className="flex-1 px-6 py-8 justify-between">
        
        {/* Header / Logo */}
        <View className="items-center mt-10 mb-6">
          <Text className="text-6xl mb-4">🤖</Text>
          <Text className="text-2xl font-bold color-white text-center mb-3">
            Bienvenido a AgenteMobil
          </Text>
          <Text className="text-sm color-gray-400 text-center leading-5 px-3">
            Tu nuevo asistente de Inteligencia Artificial que controla tu teléfono mediante comandos de voz y texto.
          </Text>
        </View>

        {/* Características / Capacidades */}
        <View className="my-4">
          <Text className="text-lg font-bold color-white mb-5">¿Qué puede hacer por ti?</Text>

          {/* Feature 1: Música */}
          <View className="flex-row mb-5 items-start">
            <Text className="text-3xl mr-4 mt-1">🎵</Text>
            <View className="flex-1">
              <Text className="text-base font-bold color-white mb-1">Controlar tu Música</Text>
              <Text className="text-xs color-gray-500 leading-4">
                Busca, reproduce, pausa y reanuda tus canciones locales sin mover un dedo.
              </Text>
            </View>
          </View>

          {/* Feature 2: Contactos */}
          <View className="flex-row mb-5 items-start">
            <Text className="text-3xl mr-4 mt-1">📞</Text>
            <View className="flex-1">
              <Text className="text-base font-bold color-white mb-1">Llamar a tus Contactos</Text>
              <Text className="text-xs color-gray-500 leading-4">
                Pídele que llame a cualquier persona de tu agenda de forma directa.
              </Text>
            </View>
          </View>

          {/* Feature 3: Navegación */}
          <View className="flex-row mb-5 items-start">
            <Text className="text-3xl mr-4 mt-1">🌐</Text>
            <View className="flex-1">
              <Text className="text-base font-bold color-white mb-1">Navegar por Internet & YouTube</Text>
              <Text className="text-xs color-gray-500 leading-4">
                Realiza búsquedas en Google y abre videos específicos al instante.
              </Text>
            </View>
          </View>
        </View>

        {/* Aviso de Privacidad / Permisos */}
        <View className="bg-[#1e1e1e] p-4 rounded-xl mb-6">
          <Text className="text-xs color-gray-300 leading-5">
            🔒 <Text className="font-bold color-white">Nota de Transparencia:</Text> A continuación, la app te solicitará permisos de Contactos, Teléfono y Audio. Son necesarios únicamente para que la IA ejecute las acciones que tú le ordenes. Tus datos nunca salen del dispositivo.
          </Text>
        </View>

        {/* Botón de Acción */}
        <TouchableOpacity 
          className="bg-[#007AFF] p-4 rounded-xl items-center mb-4 active:opacity-80" 
          onPress={requestPermissionsAndFinish}
        >
          <Text className="color-white text-base font-bold">Comenzar y Conceder Permisos</Text>
        </TouchableOpacity>

      </View>
    </ScrollView>
  );
}
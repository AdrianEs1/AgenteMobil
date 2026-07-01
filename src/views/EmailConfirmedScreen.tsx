// src/views/EmailConfirmedScreen.tsx
import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, SafeAreaView } from 'react-native';

export default function EmailConfirmedScreen({ navigation }: any) {
  useEffect(() => {
    // Redirige al login automáticamente después de 3 segundos
    const timer = setTimeout(() => {
      
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-[#0f0f0f]">
      <View className="flex-1 items-center justify-center px-6">
        
        <Text className="text-6xl mb-6">✅</Text>
        
        <Text className="text-white text-2xl font-bold mb-3 text-center">
          ¡Cuenta verificada!
        </Text>
        
        <Text className="text-gray-400 text-base text-center mb-8">
          Tu correo fue confirmado exitosamente. Redirigiendo al inicio de sesión...
        </Text>

      </View>
    </SafeAreaView>
  );
}
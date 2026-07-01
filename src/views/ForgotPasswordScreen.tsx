// src/views/ForgotPasswordScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useAuthViewModel } from '../viewmodels/AuthViewModel';

export default function ForgotPasswordScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const { forgotPassword, loading, error, clearError } = useAuthViewModel();

  const handleSubmit = async () => {
    if (!email.trim()) return;
    const success = await forgotPassword(email.trim());
    if (success) setSent(true);
  };

  return (
    <SafeAreaView className="flex-1 bg-[#0f0f0f]">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View className="flex-1 justify-center px-6">

          {/* Header */}
          <View className="items-center mb-10">
            <Text className="text-6xl mb-3">🔑</Text>
            <Text className="text-white text-3xl font-bold mb-2">Recuperar cuenta</Text>
            <Text className="text-gray-400 text-base text-center">
              Te enviaremos un enlace para restablecer tu contraseña
            </Text>
          </View>

          {sent ? (
            /* Estado de éxito */
            <View className="items-center gap-4">
              <View className="bg-green-950 border border-green-500 rounded-xl p-4 w-full">
                <Text className="text-green-400 text-sm text-center">
                  ✅ Revisa tu correo — te enviamos el enlace de recuperación
                </Text>
              </View>
              <TouchableOpacity
                className="bg-indigo-500 py-4 rounded-xl items-center w-full mt-2"
                onPress={() => navigation.navigate('Login')}
              >
                <Text className="text-white text-base font-semibold">Volver al inicio</Text>
              </TouchableOpacity>
            </View>
          ) : (
            /* Formulario */
            <View className="gap-3">
              {error && (
                <View className="bg-red-950 border border-red-500 rounded-xl p-3">
                  <Text className="text-red-400 text-sm">{error}</Text>
                </View>
              )}

              <TextInput
                className="bg-[#1f1f1f] text-white px-4 py-4 rounded-xl text-base"
                placeholder="Correo electrónico"
                placeholderTextColor="#888"
                value={email}
                onChangeText={(t) => { setEmail(t); clearError(); }}
                keyboardType="email-address"
                autoCapitalize="none"
                maxLength={100}
              />

              <TouchableOpacity
                className={`bg-indigo-500 py-4 rounded-xl items-center mt-2 ${loading ? 'opacity-60' : ''}`}
                onPress={handleSubmit}
                disabled={loading}
              >
                {loading
                  ? <ActivityIndicator color="#fff" />
                  : <Text className="text-white text-base font-semibold">Enviar enlace</Text>
                }
              </TouchableOpacity>

              <TouchableOpacity
                className="items-center mt-2"
                onPress={() => navigation.navigate('Login')}
              >
                <Text className="text-gray-400 text-sm">← Volver al inicio de sesión</Text>
              </TouchableOpacity>
            </View>
          )}

        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
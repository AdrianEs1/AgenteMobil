// src/views/LoginScreen.tsx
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

export default function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, loading, error, clearError } = useAuthViewModel();

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) return;
    await login(email.trim(), password.trim());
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
            <Text className="text-6xl mb-3">🤖</Text>
            <Text className="text-white text-3xl font-bold mb-2">Agente Móvil</Text>
            <Text className="text-gray-400 text-base">Inicia sesión para continuar</Text>
          </View>

          {/* Form */}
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

            <TextInput
              className="bg-[#1f1f1f] text-white px-4 py-4 rounded-xl text-base"
              placeholder="Contraseña"
              placeholderTextColor="#888"
              value={password}
              onChangeText={(t) => { setPassword(t); clearError(); }}
              secureTextEntry
              maxLength={72}
            />

            <TouchableOpacity
              className="self-end"
              onPress={() => navigation.navigate('ForgotPassword')}
            >
              <Text className="text-indigo-400 text-sm">¿Olvidaste tu contraseña?</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className={`bg-indigo-500 py-4 rounded-xl items-center mt-2 ${loading ? 'opacity-60' : ''}`}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading
                ? <ActivityIndicator color="#fff" />
                : <Text className="text-white text-base font-semibold">Iniciar sesión</Text>
              }
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View className="flex-row justify-center mt-8">
            <Text className="text-gray-400 text-sm">¿No tienes cuenta? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text className="text-indigo-400 text-sm font-semibold">Regístrate</Text>
            </TouchableOpacity>
          </View>

        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
// src/views/RegisterScreen.tsx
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

export default function RegisterScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const { register, loading, error, clearError } = useAuthViewModel();

  const handleRegister = async () => {
    if (!email.trim() || !password.trim()) return;
    if (password !== confirmPassword) {
      return;
    }
    const success = await register(email.trim(), password.trim());
    if (success) navigation.navigate('Login');
  };

  const passwordMismatch = confirmPassword.length > 0 && password !== confirmPassword;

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
            <Text className="text-white text-3xl font-bold mb-2">Crear cuenta</Text>
            <Text className="text-gray-400 text-base">Regístrate para empezar</Text>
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

            <View>
              <TextInput
                className={`bg-[#1f1f1f] text-white px-4 py-4 rounded-xl text-base ${passwordMismatch ? 'border border-red-500' : ''}`}
                placeholder="Confirmar contraseña"
                placeholderTextColor="#888"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
                maxLength={72}
              />
              {passwordMismatch && (
                <Text className="text-red-400 text-xs mt-1 ml-1">Las contraseñas no coinciden</Text>
              )}
            </View>

            <TouchableOpacity
              className={`bg-indigo-500 py-4 rounded-xl items-center mt-2 ${loading || passwordMismatch ? 'opacity-60' : ''}`}
              onPress={handleRegister}
              disabled={loading || passwordMismatch}
            >
              {loading
                ? <ActivityIndicator color="#fff" />
                : <Text className="text-white text-base font-semibold">Crear cuenta</Text>
              }
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View className="flex-row justify-center mt-8">
            <Text className="text-gray-400 text-sm">¿Ya tienes cuenta? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text className="text-indigo-400 text-sm font-semibold">Inicia sesión</Text>
            </TouchableOpacity>
          </View>

        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
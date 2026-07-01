// views/SettingsScreen.tsx
// views/SettingsScreen.tsx
import React, { useEffect, useState } from 'react';
import { Text, View, TouchableOpacity, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { supabase } from '../services/supabaseClient';

export default function SettingsScreen({ navigation }: any) {
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState('');
  
  // 1. Ajustamos el estado para que coincida con tus modelos reales
  const [subscription, setSubscription] = useState({
    plan: 'FREE', // Guarda FREE, PRO o ENTERPRISE
    status: 'TRIALING',
  });
  
  const [usage, setUsage] = useState({
    conversations_count: 0,
    conversations_limit: 20, // Tu default de Prisma
  });

  useEffect(() => {
    fetchUserDataAndLimits();
  }, []);

  const fetchUserDataAndLimits = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        setUserEmail(user.email || '');

        // 2. Ejecutamos ambas consultas al mismo tiempo para máxima velocidad
        const [subResult, usageResult] = await Promise.all([
          supabase
            .from('subscriptions') // Tabla mapeada por Prisma
            .select('plan, status')
            .eq('user_id', user.id)
            .single(),
          supabase
            .from('usage_limits') // Tabla mapeada por Prisma
            .select('conversations_count, conversations_limit')
            .eq('user_id', user.id)
            .single()
        ]);

        // Asignamos la suscripción si existe (si no, dejamos los defaults)
        if (subResult.data) {
          setSubscription({
            plan: subResult.data.plan,
            status: subResult.data.status,
          });
        }

        // Asignamos los consumos de los límites de uso
        if (usageResult.data) {
          setUsage({
            conversations_count: usageResult.data.conversations_count || 0,
            conversations_limit: usageResult.data.conversations_limit || 20,
          });
        }
      }
    } catch (err) {
      console.error('❌ Error inesperado cargando datos de suscripción:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    Alert.alert('Cerrar Sesión', '¿Estás seguro de que quieres salir de AgenteMobil?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Salir', style: 'destructive', onPress: () => supabase.auth.signOut() }
    ]);
  };

  // Mapeamos el Enum de Prisma a strings amigables para el usuario
  const getFriendlyPlanName = (plan: string) => {
    switch (plan) {
      case 'PRO': return 'Plan Pro 🔥';
      case 'ENTERPRISE': return 'Plan Empresarial 🚀';
      default: return 'Plan Gratuito 🛡️';
    }
  };

  const percentage = Math.min((usage.conversations_count / usage.conversations_limit) * 100, 100);

  const handleJoinWaitlist = async (planKey: 'LITE' | 'PRO', planName: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        Alert.alert('Error', 'Debes iniciar sesión para unirte a la lista de espera.');
        return;
      }

      // Insertar el registro directamente en la nueva tabla de Supabase
      const { error } = await supabase
        .from('waitlist')
        .insert([
          { 
            user_id: user.id, 
            plan_interes: planKey 
          }
        ]);

      if (error) throw error;

      // Alerta de éxito con feedback personalizado
      Alert.alert(
        "🎉 ¡Anotado con éxito!",
        `Te has unido a la lista de espera del ${planName}.\n\nTe enviaremos una notificación a ${user.email} en cuanto habilitemos las pasarelas de pago.`,
        [{ text: "¡Genial!" }]
      );

    } catch (err) {
      console.error("❌ Error al unirse al waitlist:", err);
      Alert.alert("Ops", "No pudimos registrarte en este momento. Inténtalo de nuevo.");
    }
  };

  return (
  // Cambiamos el contenedor principal por un ScrollView para que NUNCA se corte nada
    <ScrollView 
      className="flex-1 bg-[#121212]"
      contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 48, paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
    >
      
      {/* Encabezado */}
      <View className="flex-row items-center justify-between mb-8">
        <Text className="text-2xl font-bold color-white">Configuración</Text>
        <TouchableOpacity className="p-2 bg-[#1e1e1e] rounded-lg" onPress={() => navigation.goBack()}>
          <Text className="color-gray-400 text-xs">Atrás</Text>
        </TouchableOpacity>
      </View>

      {/* Tarjeta de Perfil */}
      <View className="bg-[#1e1e1e] p-4 rounded-xl flex-row items-center mb-6">
        <View className="w-12 h-12 bg-[#007AFF] rounded-full items-center justify-center mr-4">
          <Text className="color-white font-bold text-lg">
            {userEmail ? userEmail.charAt(0).toUpperCase() : 'U'}
          </Text>
        </View>
        <View>
          <Text className="text-xs color-gray-500 font-bold">CUENTA ACTIVA</Text>
          <Text className="text-base color-white font-semibold">{userEmail}</Text>
        </View>
      </View>

      {/* Tarjeta de Consumos */}
      <Text className="text-sm font-bold color-gray-400 mb-3 uppercase tracking-wider">Tu Suscripción</Text>
      
      {loading ? (
        <View className="bg-[#1e1e1e] p-6 rounded-xl items-center mb-8">
          <ActivityIndicator color="#007AFF" />
        </View>
      ) : (
        <View className="bg-[#1e1e1e] p-5 rounded-xl mb-8">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-lg font-bold color-white">
              {getFriendlyPlanName(subscription.plan)}
            </Text>
            <View className="bg-[#007AFF]/20 px-3 py-1 rounded-full">
              <Text className="color-[#007AFF] text-xs font-bold uppercase">
                {subscription.status === 'TRIALING' ? 'Prueba' : subscription.status}
              </Text>
            </View>
          </View>

          <View className="flex-row justify-between mb-2">
            <Text className="color-gray-400 text-sm">Mensajes del Agente</Text>
            <Text className="color-white text-sm font-bold">
              {usage.conversations_count} / {usage.conversations_limit}
            </Text>
          </View>

          <View className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
            <View className="h-full bg-[#007AFF] rounded-full" style={{ width: `${percentage}%` }} />
          </View>
          
          <Text className="text-[11px] color-gray-500 mt-3">
            Los límites de consumo corresponden a tu plan actual en la base de datos de Postgres.
          </Text>
        </View>
      )}

      {/* 🚀 SECCIÓN: PRÓXIMOS PLANES COMERCIALES (INTERACTIVOS) */}
      <Text className="text-sm font-bold color-gray-400 mb-4 uppercase tracking-wider">
        Planes Disponibles Próximamente
      </Text>

      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false} 
        contentContainerStyle={{ gap: 16, paddingRight: 16 }}
        className="flex-row mb-10" // Añadido un poco más de separación abajo
      >
        {/* Tarjeta Plan Lite - $8 USD */}
        <TouchableOpacity 
          onPress={() => handleJoinWaitlist('LITE', 'Plan Lite ($8/mes)')}
          activeOpacity={0.8}
          className="w-64 bg-[#1e1e1e] p-5 rounded-2xl border border-gray-800 justify-between"
        >
          <View>
            <View className="flex-row justify-between items-center mb-2">
              <Text className="text-base font-bold color-white">Plan Lite</Text>
            </View>
            
            <View className="flex-row items-baseline mb-4">
              <Text className="text-2xl font-bold color-white">$8</Text>
              <Text className="color-gray-500 text-xs ml-1">/ mes</Text>
            </View>

            <View className="gap-2 mb-4">
              <Text className="text-xs color-gray-300">⚡ <Text className="font-bold">1,000</Text> Acciones de IA al mes</Text>
              <Text className="text-xs color-gray-300">🧠 Respuestas extendidas (2k tokens)</Text>
              <Text className="text-xs color-gray-300">🎵 Control total de Herramientas nativas (música, telefono, contactos, navegador, youtube)</Text>
            </View>
          </View>

          <View className="bg-indigo-500/10 p-2.5 rounded-xl items-center mt-2 border border-indigo-500/20">
            <Text className="color-indigo-400 text-xs font-bold">Ingresar a lista de espera 🚀</Text>
          </View>
        </TouchableOpacity>

        {/* Tarjeta Plan Pro - $15 USD */}
        <TouchableOpacity 
          onPress={() => handleJoinWaitlist('PRO', 'Plan Pro ($15/mes)')}
          activeOpacity={0.8}
          className="w-64 bg-[#1e1e1e] p-5 rounded-2xl border border-indigo-500/30 justify-between"
        >
          <View>
            <View className="flex-row justify-between items-center mb-2">
              <Text className="text-base font-bold color-white">Plan Pro</Text>
              <View className="bg-indigo-500/20 px-2 py-0.5 rounded-md">
                <Text className="color-indigo-400 text-[10px] font-bold">RECOMENDADO</Text>
              </View>
            </View>
            
            <View className="flex-row items-baseline mb-4">
              <Text className="text-2xl font-bold color-white">$15</Text>
              <Text className="color-gray-500 text-xs ml-1">/ mes</Text>
            </View>

            <View className="gap-2 mb-4">
              <Text className="text-xs color-gray-300">🚀 <Text className="font-bold">2,500</Text> Acciones de IA al mes</Text>
              <Text className="text-xs color-gray-300">⚡ Máxima velocidad y prioridad alta</Text>
              <Text className="text-xs color-gray-300">🛠️ Incluye todo lo del plan Lite además de Soporte preferente y accesos beta</Text>
            </View>
          </View>

          <View className="bg-indigo-500 p-2.5 rounded-xl items-center mt-2">
            <Text className="color-white text-xs font-bold">Ingresar a lista de espera 🔥</Text>
          </View>
        </TouchableOpacity>
      </ScrollView>

      {/* 🚪 El botón de Cerrar Sesión queda abajo de todo de manera natural */}
      <View className="mt-4">
        <TouchableOpacity 
          className="bg-red-600/10 border border-red-600/30 p-4 rounded-xl items-center active:opacity-85"
          onPress={handleSignOut}
        >
          <Text className="color-red-500 text-base font-bold">Cerrar Sesión</Text>
        </TouchableOpacity>
        <Text className="text-center color-gray-600 text-xs mt-4">AgenteMobil v1.0.0 Beta</Text>
      </View>

    </ScrollView>
  );
}
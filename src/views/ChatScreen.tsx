import React, { useRef, useState, useEffect } from 'react';
import Markdown from 'react-native-markdown-display';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Keyboard // <--- Importante añadir esto
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useChatViewModel } from '../viewmodels/ChatViewModel';
import { Message } from '../models/Message';

export default function ChatScreen({navigation}: any) {
  const { messages, sendMessage, agentStatus, statusMessage } = useChatViewModel();
  const [input, setInput] = useState('');
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);
  const MAX_INPUT_LENGTH = 500;
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const hasMessages = messages.length > 0;

  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    const showSubscription = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (e) => {
        setKeyboardVisible(true);
        setKeyboardHeight(e.endCoordinates.height);
      }
    );
    const hideSubscription = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => {
        setKeyboardVisible(false);
        setKeyboardHeight(0);
      }
    );

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  const handleSend = () => {
    if (!input.trim()) return;
    if (input.trim().length > MAX_INPUT_LENGTH) return;
    sendMessage(input.trim());
    setInput('');
  };

  const renderMessage = ({ item }: { item: Message }) => (
    <View className={`max-w-[80%] px-4 py-3 rounded-2xl mb-2 ${
      item.role === 'user' ? 'self-end bg-indigo-500' : 'self-start bg-[#1f1f1f]'
    }`}>
      {item.role === 'user' ? (
        <Text className="text-white text-base">{item.content}</Text>
      ) : (
        <Markdown style={{
          body: { color: '#ffffff', fontSize: 15 },
          strong: { color: '#ffffff', fontWeight: 'bold' },
          code_inline: { backgroundColor: '#2d2d2d', color: '#e06c75', borderRadius: 4, paddingHorizontal: 4 },
          fence: { backgroundColor: '#2d2d2d', borderRadius: 8, padding: 12 },
          link: { color: '#818cf8' },
        }}>
          {item.content}
        </Markdown>
      )}
    </View>
  );

  return (
    // 1. Reemplazamos KeyboardAvoidingView por un View regular de fondo
    <View className="flex-1 bg-[#0f0f0f]">
      <SafeAreaView className="flex-1">
        
        {/* Header - Corregido agregando flex-1 al texto para empujar el engranaje */}
        <View className="px-4 pt-6 pb-3 py-3 border-b border-[#222] flex-row items-center justify-between">
          
          <View className="flex-row items-center gap-3 flex-1">
            <Text className="text-2xl">🤖</Text>
            <View>
              <Text className="text-white font-semibold text-base">Agente Móvil</Text>
              <Text className="text-gray-400 text-xs">
                {agentStatus !== 'idle' ? statusMessage : 'En línea'}
              </Text>
            </View>
          </View>

          <TouchableOpacity 
            className="p-2 bg-[#1e1e1e] rounded-full"
            onPress={() => navigation.navigate('Settings')}
          >
            <Text className="text-lg">⚙️</Text>
          </TouchableOpacity>
        </View>

        {/* Contenedor dinámico */}
        <View className={`flex-1 ${hasMessages ? 'justify-end' : 'justify-center'}`}>
          {hasMessages ? (
            <FlatList
              ref={flatListRef}
              data={messages}
              keyExtractor={(item) => item.id}
              renderItem={renderMessage}
              contentContainerStyle={{ 
                paddingHorizontal: 16, 
                paddingTop: 16,
                gap: 4,
              }}
              onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
            />
          ) : (
            <View className="items-center mb-8">
              <Text className="text-4xl mb-4">🤖</Text>
              <Text className="text-white text-lg font-semibold mb-2">¿En qué te ayudo?</Text>
              <Text className="text-gray-400 text-sm text-center px-8">
                Puedo controlar tu música, leer notificaciones, hacer llamadas y más.
              </Text>
            </View>
          )}

          {agentStatus !== 'idle' && (
            <View className="px-4 py-2 flex-row items-center gap-2">
              <View className="w-2 h-2 rounded-full bg-indigo-400" />
              <Text className="text-gray-400 text-xs italic">{statusMessage}</Text>
            </View>
          )}

          {/* Input dentro del contenedor cuando NO hay mensajes */}
          {!hasMessages && (
            <View 
              style={{ 
                // Si el teclado está abierto, usa la altura del teclado de forma exacta.
                // Si está cerrado, le mete el margen de 160px (el equivalente a mb-40) para centrarlo arriba.
                marginBottom: isKeyboardVisible ? keyboardHeight + 12 : 160 
              }}
              className="px-4 pt-3 flex-row items-end gap-2"
            >
              <TextInput
                className="flex-1 bg-[#1f1f1f] text-white px-4 py-3 rounded-3xl text-base max-h-28"
                value={input}
                onChangeText={setInput}
                placeholder="Escribe un mensaje..."
                placeholderTextColor="#888"
                multiline
                maxLength={MAX_INPUT_LENGTH}
              />

              {/* Mostrar longitud de input cercana al límite */}
              {input.length > 400 && (
                <Text className="text-gray-500 text-xs text-right px-1 mb-3">
                  {input.length}/{MAX_INPUT_LENGTH}
                </Text>
              )}

              <TouchableOpacity
                className={`w-11 h-11 rounded-full items-center justify-center ${
                  input.trim() ? 'bg-indigo-500' : 'bg-[#1f1f1f]'
                }`}
                onPress={handleSend}
                disabled={!input.trim()}
              >
                <Text className="text-white text-lg">➤</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Input con mensajes (Usa tu estilo dinámico perfecto) */}
          {hasMessages && (
            <View 
              style={{ marginBottom: isKeyboardVisible ? keyboardHeight + 12 : 16 }}
              className="px-4 pt-3 flex-row items-end gap-2 border-t border-[#222]"
            >
              <TextInput
                className="flex-1 bg-[#1f1f1f] text-white px-4 py-3 rounded-3xl text-base max-h-28"
                value={input}
                onChangeText={setInput}
                placeholder="Escribe un mensaje..."
                placeholderTextColor="#888"
                multiline
              />
              <TouchableOpacity
                className={`w-11 h-11 rounded-full items-center justify-center ${
                  input.trim() ? 'bg-indigo-500' : 'bg-[#1f1f1f]'
                }`}
                onPress={handleSend}
                disabled={!input.trim()}
              >
                <Text className="text-white text-lg">➤</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </SafeAreaView>
    </View>
  );
}
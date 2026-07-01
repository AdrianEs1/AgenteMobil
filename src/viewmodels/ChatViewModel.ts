import { v4 as uuidv4 } from 'uuid';
import { create } from 'zustand';
import { agentService } from '../services/AgentService';
import { Message } from '../models/Message';

interface ChatState {
  messages: Message[];
  conversationId: string | null;
  agentStatus: 'idle' | 'analyzing' | 'thinking' | 'executing' | 'processing' | 'saving';
  statusMessage: string;

  // Acciones
  sendMessage: (content: string) => void;
  setConversationId: (id: string) => void;
  reset: () => void;
}

export const useChatViewModel = create<ChatState>((set, get) => {

  // Suscripción a eventos del WebSocket — se registra una sola vez
  agentService.subscribe((event) => {
    switch (event.type) {
      case 'analyzing':
      case 'thinking':
      case 'executing':
      case 'processing':
      case 'saving':
        set({ agentStatus: event.type, statusMessage: event.message });
        break;

      case 'final_response': {
        const newMessage: Message = {
          id: uuidv4(),
          conversation_id: get().conversationId ?? '',
          role: 'assistant',
          content: event.content,
          created_at: new Date().toISOString(),
        };
        set((state) => ({
          messages: [...state.messages, newMessage],
          agentStatus: 'idle',
          isStreaming: false,
          streamingText: '',
        }));
        break;
      }

      case 'error':
        console.error('Error del agente:', event.message);
        set({ agentStatus: 'idle' });
        break;
    }
  });

  return {
    messages: [],
    conversationId: null,
    agentStatus: 'idle',
    statusMessage: '',
    isStreaming: false,
    streamingText: '',

    sendMessage: (content: string) => {
      const { conversationId } = get();
      const conv = conversationId ?? uuidv4();

      const userMessage: Message = {
        id: uuidv4(),
        conversation_id: conv,
        role: 'user',
        content,
        created_at: new Date().toISOString(),
      };

      set((state) => ({
        messages: [...state.messages, userMessage],
        conversationId: conv,
        agentStatus: 'analyzing',
      }));

      agentService.sendMessage(content);
    },

    setConversationId: (id: string) => set({ conversationId: id }),

    reset: () => set({ messages: [], conversationId: null, agentStatus: 'idle' }),
  };
});
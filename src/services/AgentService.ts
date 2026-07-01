// src/services/AgentService.ts
import { runOrchestrator} from '../orchestrator';
import { TOOL_REGISTRY } from './ToolRegistry';

type AgentEvent =
  | { type: 'analyzing' | 'thinking' | 'executing' | 'processing' | 'saving'; message: string }
  | { type: 'final_response'; content: string }
  | { type: 'error'; message: string };

type EventListener = (event: AgentEvent) => void;

class AgentService {
  private listeners: Set<EventListener> = new Set();
  private conversationHistory: any[] = [];

  async sendMessage(userInput: string) {
    try {
      const result = await runOrchestrator(
        'local-user',
        userInput,
        this.conversationHistory,
        async (toolName, input) => TOOL_REGISTRY.execute(toolName, input),
        (eventType, message) => {
          this.notifyListeners({ type: eventType as any, message });
        }
      );

      // Actualiza historial
      this.conversationHistory.push(
        { role: 'user', parts: [{ text: userInput }] },
        { role: 'model', parts: [{ text: result.message }] }
      );

      this.notifyListeners({ type: 'final_response', content: result.message });

    } catch (e) {
      console.error('❌ Error detallado:', e);
      this.notifyListeners({ type: 'error', message: 'Error procesando tu mensaje' });
    }
  }

  subscribe(listener: EventListener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notifyListeners(event: AgentEvent) {
    this.listeners.forEach(listener => listener(event));
  }

  clearHistory() {
    this.conversationHistory = [];
  }
}

export const agentService = new AgentService();
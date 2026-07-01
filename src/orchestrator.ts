import { getUserSemaphore } from './services/userSemaphore.ts';
import { geminiClient, MODEL_NAME } from './services/geminiClient.ts';
import { TOOL_REGISTRY } from './services/ToolRegistry.ts';
import type { Content, Part} from '@google/genai';

const MAX_TOOL_ITERATIONS = 10;


export type EventCallback = (type: string, message: string) => void;

export type ToolExecutorBridge = (
  toolName: string,
  input: Record<string, unknown>
) => Promise<string>;

export async function runOrchestrator(
  userId: string,
  userInput: string,
  conversationHistory: Content[],
  executeToolOnDevice: ToolExecutorBridge,
  onEvent?: EventCallback
): Promise<{ success: boolean; message: string }> {


  const semaphore = getUserSemaphore(userId);

  if (semaphore.isLocked()) {
    return {
      success: false,
      message: 'Demasiadas solicitudes simultáneas. Intenta en un momento.',
    };
  }

  const release = await semaphore.acquire();
  try {
    
    onEvent?.('analyzing', 'Analizando tu petición...');

    const systemInstruction = `Eres un asistente inteligente que vive dentro del celular del usuario.
    Puedes ejecutar acciones reales en su dispositivo usando las herramientas disponibles.
    Responde de forma natural y breve.`;

    const declarations = TOOL_REGISTRY.getGeminiDeclarations();

    const contents: Content[] = [
      ...conversationHistory,
      { role: 'user', parts: [{ text: userInput }] },
    ];

    onEvent?.('thinking', 'El agente está procesando...');

    let finalText = '';

    for (let iteration = 0; iteration < MAX_TOOL_ITERATIONS; iteration++) {
      const response = await geminiClient.models.generateContent({
        model: MODEL_NAME,
        contents,
        config: {
          systemInstruction,
          tools: [{ functionDeclarations: declarations }],
          temperature: 0.7,} 
      }, iteration === 0

    );

      const candidate = response.candidates?.[0];
      const parts: Part[] = candidate?.content?.parts ?? [];

      console.log('🤖 Respuesta Gemini:', JSON.stringify(parts, null, 2));

      const functionCalls = parts.filter((p) => p.functionCall);
      const textParts = parts.filter((p) => p.text);

      if (functionCalls.length === 0) {
        finalText = textParts.map((p) => p.text).join('');
        break;
      }

      contents.push({ role: 'model', parts });

      onEvent?.('executing', `Ejecutando ${functionCalls.length} acción(es)...`);

      const functionResponses: Part[] = await Promise.all(
        functionCalls.map(async (fc) => {
          const name = fc.functionCall!.name!;
          const args = fc.functionCall!.args ?? {};

          let result: string;
          try {
            result = await executeToolOnDevice(name, args);
          } catch (e) {
            result = `Error ejecutando ${name}: ${e}`;
          }

          return {
            functionResponse: {
              name,
              response: { result },
            },
          } as Part;
        })
      );

      onEvent?.('processing', 'Procesando resultado...');

      contents.push({ role: 'user', parts: functionResponses });
    }

    onEvent?.('saving', 'Finalizando...');

    return {
      success: true,
      message: finalText || 'Operación completada.',
    };
  }finally {
    release();
    }}

/**
 * Welcome to Cloudflare Workers! This is your first worker.
 *
 * - Run `npm run dev` in your terminal to start a development server
 * - Open a browser tab at http://localhost:8787/ to see your worker in action
 * - Run `npm run deploy` to publish your worker
 *
 * Bind resources to your worker in `wrangler.jsonc`. After adding bindings, a type definition for the
 * `Env` object can be regenerated with `npm run cf-typegen`.
 *
 * Learn more at https://developers.cloudflare.com/workers/
 */

import { GoogleGenAI } from '@google/genai';

export interface Env {
  TOKENS: KVNamespace;
  GEMINI_API_KEY: string;
  GEMINI_MODEL: string;
  SUPABASE_URL: string;
  SUPABASE_ANON_KEY: string;
}

// Interfaz para el contexto de ejecución de Cloudflare
export interface ExecutionContext {
  waitUntil(promise: Promise<any>): void;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    if (request.method !== 'POST') {
      return new Response('Method not allowed', { status: 405 });
    }

    // 1. VALIDA EL JWT DE SUPABASE PRIMERO
    const userToken = request.headers.get('X-User-Token');
    const isNewTurn = request.headers.get('X-Is-New-Turn') === 'true';
    
    if (!userToken) return new Response('Token requerido', { status: 401 });

    const supabaseAuthResponse = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
      headers: {
        Authorization: `Bearer ${userToken}`,
        apikey: env.SUPABASE_ANON_KEY,
      },
    });

    if (!supabaseAuthResponse.ok) {
      return new Response('Token inválido', { status: 401 });
    }

    const userData = await supabaseAuthResponse.json() as any;
    const userId = userData.id;

    // 2. RATE LIMIT PARA AGENTIC LOOPS (Ráfaga por Minuto)
    const currentMinute = Math.floor(Date.now() / 60000); 
    const burstKey = `burst:${userId}:${currentMinute}`;
    const currentBurst = parseInt(await env.TOKENS.get(burstKey) || '0');
    const MAX_BURST_PER_MINUTE = 25; 

    if (currentBurst >= MAX_BURST_PER_MINUTE) {
      return new Response('El agente está procesando demasiadas tareas simultáneas. Espera un minuto.', { 
        status: 429,
        headers: { 'Retry-After': '60' }
      });
    }

    // Incrementamos ráfaga (expira en 2 min para asegurar limpieza)
    await env.TOKENS.put(burstKey, String(currentBurst + 1), { expirationTtl: 120 });

    // 3. CONSULTA DINÁMICA DE LÍMITES EN SU TABLA CORRESPONDIENTE
    const usageResponse = await fetch(
      `${env.SUPABASE_URL}/rest/v1/usage_limits?user_id=eq.${userId}&select=conversations_count,conversations_limit`,
      {
        headers: {
          apikey: env.SUPABASE_ANON_KEY,
          Authorization: `Bearer ${userToken}`,
        },
      }
    );

    if (!usageResponse.ok) {
      return new Response('Error al verificar límites de uso', { status: 500 });
    }

    const usageData = await usageResponse.json() as any[];
    const userUsage = usageData[0] || { conversations_count: 0, conversations_limit: 15 };

    // 4. EL LÍMITE YA VIENE DIRECTAMENTE DE TU BASE DE DATOS LOCAL
    const dailyLimit = userUsage.conversations_limit;
    const currentUsage = userUsage.conversations_count;

    if (currentUsage >= dailyLimit) {
      return new Response('Límite de conversaciones alcanzado para tu plan', { status: 429 });
    }

    // 5. LLAMADA AL SDK DE GEMINI
    const body = await request.json() as any;
    // Validar longitud del último mensaje del usuario
    const contents = body.contents ?? [];
    const lastUserContent = contents[contents.length - 1];
    const lastText = lastUserContent?.parts?.[0]?.text ?? '';

    if (lastText.length > 500) {
      return new Response('Mensaje demasiado largo.', { status: 400 });
    }

    if (contents.length === 0) {
      return new Response('Contenido vacío.', { status: 400 });
    }

    const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
    
    const response = await ai.models.generateContent({
      model: env.GEMINI_MODEL,
      contents: body.contents,
      config: {
        ...body.config,
        toolConfig: { functionCallingConfig: { mode: 'AUTO' } },
      }
    });

    // 6. INCREMENTO INTELIGENTE EN SUPABASE (Solo si el Humano inició el turno)
    if (isNewTurn) {
      const finalUsage = currentUsage + 1;

      ctx.waitUntil(
        fetch(`${env.SUPABASE_URL}/rest/v1/usage_limits?user_id=eq.${userId}`, {
          method: 'PATCH',
          headers: {
            'apikey': env.SUPABASE_ANON_KEY,
            'Authorization': `Bearer ${userToken}`,
            'Content-Type': 'application/json',
            'Prefer': 'resolution=merge-duplicates'
          },
          body: JSON.stringify({
            conversations_count: finalUsage // O tu lógica de RPC / incremento nativo
          })
        }).catch(err => console.error("Error guardando histórico en Supabase:", err))
      );
    }

    // 7. Respuesta inmediata al cliente
    return Response.json(response);
  },
};
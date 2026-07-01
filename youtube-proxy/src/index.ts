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

export interface Env {
  TOKENS: KVNamespace;
  YOUTUBE_API_KEY: string;
  SUPABASE_URL: string;
  SUPABASE_ANON_KEY: string;
}

export interface ExecutionContext {
  waitUntil(promise: Promise<any>): void;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    if (request.method !== 'POST') {
      return new Response('Method not allowed', { status: 405 });
    }

    // 1. VALIDA EL JWT DE SUPABASE
    const userToken = request.headers.get('X-User-Token');
    if (!userToken) return new Response('Token requerido', { status: 401 });

    // 🔴 AGREGA ESTO PARA MONITORIZAR EN WRANGLER TAIL:
    console.log("🎫 Token recibido en Worker (primeros 20 caracteres):", userToken.substring(0, 20));
    console.log("🔗 URL Destino:", `${env.SUPABASE_URL}/auth/v1/user`);

    const supabaseAuthResponse = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
      headers: {
        Authorization: `Bearer ${userToken}`,
        apikey: env.SUPABASE_ANON_KEY,
      },
    });

    if (!supabaseAuthResponse.ok) {
      const errBody = await supabaseAuthResponse.text();
      console.error(`❌ Supabase Auth rechazó el token. Status: ${supabaseAuthResponse.status}. Respuesta:`, errBody);
      return new Response('Token inválido', { status: 401 });
    }

    const userData = await supabaseAuthResponse.json() as any;
    const userId = userData.id;

    // 2. RATE LIMIT (más bajo porque YouTube solo tiene 10k unidades/día)
    const currentMinute = Math.floor(Date.now() / 60000);
    const burstKey = `yt:burst:${userId}:${currentMinute}`;
    const currentBurst = parseInt(await env.TOKENS.get(burstKey) || '0');
    const MAX_BURST_PER_MINUTE = 10;

    if (currentBurst >= MAX_BURST_PER_MINUTE) {
      return new Response('Demasiadas búsquedas. Espera un momento.', {
        status: 429,
        headers: { 'Retry-After': '60' }
      });
    }

    await env.TOKENS.put(burstKey, String(currentBurst + 1), { expirationTtl: 120 });

    // 3. BÚSQUEDA EN YOUTUBE
    const body = await request.json() as { query: string };

    if (!body.query) {
      return new Response('Query requerido', { status: 400 });
    }

    const ytResponse = await fetch(
      `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(body.query)}&type=video&maxResults=1&key=${env.YOUTUBE_API_KEY}`
    );

    if (!ytResponse.ok) {
      return new Response('Error al buscar en YouTube', { status: 500 });
    }

    const ytData = await ytResponse.json() as any;
    const firstItem = ytData.items?.[0];

    if (!firstItem) {
      return new Response('No se encontraron resultados', { status: 404 });
    }

    return Response.json({
      videoId: firstItem.id.videoId,
      title: firstItem.snippet.title,
      channel: firstItem.snippet.channelTitle,
    });
  },
};

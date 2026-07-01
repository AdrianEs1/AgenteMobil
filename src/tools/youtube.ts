// src/tools/youtube.ts
import { TOOL_REGISTRY } from '../services/ToolRegistry';
import { NativeModules } from 'react-native';
import { getAuthToken } from '../services/AuthService'; 
import { error } from 'node:console';

const { YouTubeModule } = NativeModules;

const YOUTUBE_WORKER_URL = 'https://youtube-proxy.armeroadrian2.workers.dev';

TOOL_REGISTRY.register({
  group: 'youtube',
  name: 'controlar_youtube',
  description: 'Controla YouTube: reproduce una canción o video específico, busca contenido general, o abre el canal de un creador.',
  parameters: {
    type: 'object',
    properties: {
      action: {
        type: 'string',
        enum: ['REPRODUCIR', 'BUSCAR', 'ABRIR_CANAL'],
        description: 'REPRODUCIR: busca y reproduce automáticamente el video más relevante. BUSCAR: abre YouTube con los resultados de búsqueda. ABRIR_CANAL: va directamente al canal de un creador.',
      } as any,
      query: {
        type: 'string',
        description: 'El término de búsqueda, nombre de canción, artista o canal (ej. "Blinding Lights The Weeknd" o "lofi hip hop").',
      },
    },
    required: ['action', 'query'],
  },
  execute: async (args) => {
    const action = args.action as string;
    const query = args.query as string;

    console.log(`📺 YouTube | acción: ${action} | query: ${query}`);

    // REPRODUCIR: primero obtiene el videoId desde el Worker
    if (action === 'REPRODUCIR') {
      const userToken = await getAuthToken();

      const workerResponse = await fetch(YOUTUBE_WORKER_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Token': userToken ?? '',
        },
        body: JSON.stringify({ query }),
      });

      if (!workerResponse.ok) {
        return 'No se pudo encontrar el video. Intenta con BUSCAR.';
      }

      const { videoId, title, channel } = await workerResponse.json() as any;

      await YouTubeModule.openYouTube('REPRODUCIR', videoId);
      return `Reproduciendo "${title}" de ${channel}.`;
    }

    // BUSCAR y ABRIR_CANAL: van directo al módulo nativo
    const result = await YouTubeModule.openYouTube(action, query);
    return result
      ? `YouTube abierto en la acción: ${action}.`
      : 'No se pudo abrir YouTube.';
  },
});
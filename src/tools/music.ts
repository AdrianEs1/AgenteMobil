// src/tools/music.ts
import { TOOL_REGISTRY } from '../services/ToolRegistry';
import { NativeModules } from 'react-native';

const { MusicModule } = NativeModules;

TOOL_REGISTRY.register({
  group: 'music',
  name: 'listar_canciones',
  description: 'Lista canciones disponibles en el almacenamiento del dispositivo. Puede listar cualquier cantidad de canciones según el límite especificado.',
  parameters: {
    type: 'object',
    properties: {
      query: { type: 'string', description: 'Texto para buscar en el título de la canción. Omitir para listar todas.' },
      limit: { type: 'number', description: 'Cantidad máxima de canciones a retornar. Por defecto 10.' },
    },
    required: [],
  },
  execute: async (args) => {
    const songs = await MusicModule.listSongs(args.query as string ?? '');
    const limit = (args.limit as number) ?? 10;
    console.log('🎵 Canciones encontradas:', songs);
    return JSON.stringify(songs.slice(0, limit));
  },
});

TOOL_REGISTRY.register({
  group: 'music',
  name: 'reproducir_cancion',
  description: 'Reproduce una canción específica usando su ID (obtenido de listar_canciones).',
  parameters: {
    type: 'object',
    properties: {
      song_id: { type: 'string', description: 'ID de la canción a reproducir' },
    },
    required: ['song_id'],
  },
  execute: async (args) => {
    console.log('🎵 Intentando reproducir song_id:', args.song_id);
    await MusicModule.play(args.song_id as string);
    return 'Reproduciendo canción.';
  },
});

TOOL_REGISTRY.register({
  group: 'music',
  name: 'pausar_musica',
  description: 'Pausa la reproducción de música actual.',
  parameters: { type: 'object', properties: {}, required: [] },
  execute: async () => {
    console.log('⏸️ Intentando pausar...');
    const result = await MusicModule.pause();
    console.log('⏸️ Resultado pausa:', result);
    return 'Música pausada.';
},
});

TOOL_REGISTRY.register({
  group: 'music',
  name: 'reanudar_musica',
  description: 'Reanuda la reproducción de música pausada.',
  parameters: { type: 'object', properties: {}, required: [] },
  execute: async () => {
    await MusicModule.resume();
    return 'Música reanudada.';
  },
});
// src/tools/browser.ts
import { TOOL_REGISTRY } from '../services/ToolRegistry';
import { NativeModules } from 'react-native';

const { BrowserModule } = NativeModules;

TOOL_REGISTRY.register({
  group: 'browser',
  name: 'abrir_navegador',
  description: 'Abre el navegador del teléfono para realizar una búsqueda en Google o cargar una URL específica.',
  parameters: {
    type: 'object',
    properties: {
      query: { type: 'string', description: 'Texto o frase que el usuario quiere buscar en Google (ej. "restaurantes cerca"). Opcional si se pasa una url.' },
      url: { type: 'string', description: 'La URL completa a abrir (ej. "https://google.com"). Opcional si se pasa una query.' },
    },
    required: [],
  },
  execute: async (args) => {
    const query = (args.query as string) ?? '';
    const url = (args.url as string) ?? '';

    console.log('🌐 Ejecutando herramienta de navegador con query:', query, 'url:', url);
    
    const result = await BrowserModule.open(query, url);
    return result ? 'Navegador abierto con éxito.' : 'No se pudo abrir el navegador.';
  },
});
import { TOOL_REGISTRY } from '../services/ToolRegistry';
import { AgentBridge } from '../services/AgentBridge';

TOOL_REGISTRY.register({
  group: 'notifications',
  name: 'leer_notificaciones',
  description: 'Lee notificaciones recientes de cualquier app instalada en el dispositivo.',
  parameters: {
    type: 'object',
    properties: {
      app: { type: 'string', description: 'Nombre de la app, ej: WhatsApp. Omitir para todas.' },
    },
    required: [],
  },
  execute: async (args) => {
    const res = await AgentBridge.getNotifications(args.app as string);
    return res.success ? JSON.stringify(res.data) : `Error: ${res.error}`;
  },
});
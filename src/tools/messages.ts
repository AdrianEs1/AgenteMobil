import { TOOL_REGISTRY } from '../services/ToolRegistry';
import { AgentBridge } from '../services/AgentBridge';

TOOL_REGISTRY.register({
  group: 'messages',
  name: 'responder_mensaje',
  description: 'Responde un mensaje de WhatsApp, SMS u otra app de mensajería.',
  parameters: {
    type: 'object',
    properties: {
      app: { type: 'string', description: 'App donde responder' },
      contacto: { type: 'string', description: 'Nombre o número del contacto' },
      mensaje: { type: 'string', description: 'Texto a enviar' },
    },
    required: ['app', 'contacto', 'mensaje'],
  },
  execute: async (args) => {
    const res = await AgentBridge.replyToNotification(
      args.app as string,
      args.contacto as string,
      args.mensaje as string
    );
    return res.success ? 'Mensaje enviado correctamente.' : `Error: ${res.error}`;
  },
});
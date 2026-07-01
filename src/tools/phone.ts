// src/tools/phone.ts
import { TOOL_REGISTRY } from '../services/ToolRegistry';
import { NativeModules } from 'react-native';

const { PhoneModule } = NativeModules;

TOOL_REGISTRY.register({
  group: 'phone',
  name: 'gestionar_telefono',
  description: 'Permite realizar llamadas telefónicas directamente o buscar números de teléfono en la lista de contactos del dispositivo.',
  parameters: {
    type: 'object',
    properties: {
      action: {
        type: 'string',
        description: 'La acción a realizar: LLAMAR para iniciar una llamada, o BUSCAR_CONTACTO para obtener el número de alguien, CREAR_CONTACTO para crear el contacto de un usuario',
        enum: ['LLAMAR', 'BUSCAR_CONTACTO', 'CREAR_CONTACTO']
      } as any,
      name: { type: 'string', description: 'El nombre del contacto a buscar, llamar o guardar (ej. "Mamá", "Carlos Ingeniero").' },
      number: { type: 'string', description: 'El número de teléfono directo si el usuario lo dictó numéricamente. Opcional.' },
    },
    required: ['action'],
  },
  execute: async (args) => {
    const action = args.action as string;
    const name = (args.name as string) ?? '';
    const number = (args.number as string) ?? '';

    console.log(`📞 Ejecutando Teléfono - Acción: ${action}, Nombre: ${name}, Número: ${number}`);

    if (action === 'BUSCAR_CONTACTO') {
      const contacts = await PhoneModule.searchContact(name);
      return JSON.stringify(contacts);
    }

    if (action === 'LLAMAR') {
      const success = await PhoneModule.makeCall(name, number);
      return success ? 'Iniciando llamada...' : 'No se pudo realizar la llamada. Verifica los permisos.';
    }

    if (action === 'CREAR_CONTACTO') {
      const success = await PhoneModule.createContact(name, number)
      return success ? 'Iniciando formulario para guardar contacto...' : 'No se pudo abrir el formulario';
    }

    return 'Acción no reconocida.';
  },
});
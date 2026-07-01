// src/services/ToolRegistry.ts

export interface ToolDefinition {
  name: string;
  group: string;
  description: string;
  parameters: {
    type: 'object';
    properties: Record<string, { type: string; description: string }>;
    required: string[];
  };
  execute: (args: Record<string, unknown>) => Promise<string>;
}

class ToolRegistry {
  private tools = new Map<string, ToolDefinition>();

  register(def: ToolDefinition) {
    const fullName = `${def.group}_${def.name}`;
    this.tools.set(fullName, def);
  }

  getGeminiDeclarations() {
    return Array.from(this.tools.entries()).map(([fullName, def]) => ({
      name: fullName,
      description: def.description,
      parameters: def.parameters, // ✅ esto es Gemini
    }));
  }

  async execute(fullName: string, args: Record<string, unknown>): Promise<string> {
    const tool = this.tools.get(fullName);
    if (!tool) {
      return `Herramienta '${fullName}' no encontrada en el registro.`;
    }
    try {
      return await tool.execute(args);
    } catch (e) {
      return `Error ejecutando ${fullName}: ${e}`;
    }
  }
}

export const TOOL_REGISTRY = new ToolRegistry();
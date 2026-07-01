// services/geminiClient.ts (versión móvil)
//import { supabase } from "./supabaseClient";
import { getAuthToken } from "./AuthService";

export const MODEL_NAME = 'gemini-3.1-flash-lite';
//const TOKEN_USER = 'TOKEN-PRUEBA-001';

export const geminiClient = {
  models: {
    generateContent: async (params: any, isNewTurn: boolean = false) => {
      const token = await getAuthToken();
      const response = await fetch('https://gemini-proxy.armeroadrian2.workers.dev', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Token': token ?? '',
          'X-Is-New-Turn': isNewTurn ? 'true' : 'false'
        },
        body: JSON.stringify(params),
      });
      const result = await response.json();
      //console.log('📦 Respuesta del Worker:', JSON.stringify(data, null, 2));
      return result;
    }

  }
};


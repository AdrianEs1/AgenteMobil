// src/services/AgentBridge.ts — ahora SOLO bridge puro, sin lógica de negocio
import { NativeModules, Platform } from 'react-native';
const { AgentBridge: NativeBridge } = NativeModules;

export interface BridgeResponse {
  success: boolean;
  data?: unknown;
  error?: string;
}

const checkBridge = () => {
  if (Platform.OS !== 'android') throw new Error('Solo disponible en Android');
  if (!NativeBridge) throw new Error('Módulo nativo no encontrado');
};

export const AgentBridge = {
  getNotifications: async (app?: string) => { checkBridge(); return NativeBridge.getNotifications(app ?? 'all'); },
  replyToNotification: async (app: string, c: string, m: string) => { checkBridge(); return NativeBridge.replyToNotification(app, c, m); },
  makeCall: async (numero: string) => { checkBridge(); return NativeBridge.makeCall(numero); },
  sendSms: async (numero: string, mensaje: string) => { checkBridge(); return NativeBridge.sendSms(numero, mensaje); },
  getContacts: async (query?: string) => { checkBridge(); return NativeBridge.getContacts(query ?? ''); },
  controlMedia: async (accion: string, query?: string) => { checkBridge(); return NativeBridge.controlMedia(accion, query ?? ''); },
  openApp: async (appName: string) => { checkBridge(); return NativeBridge.openApp(appName); },
  setSystemSetting: async (setting: string, value: string) => { checkBridge(); return NativeBridge.setSystemSetting(setting, value); },
};
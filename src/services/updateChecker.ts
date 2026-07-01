import { Platform } from 'react-native';
// Necesitas: yarn add react-native-device-info
import DeviceInfo from 'react-native-device-info';

// ⚠️ CAMBIA esto por tu usuario/repo de GitHub
const GITHUB_OWNER = 'AdrianEs1';
const GITHUB_REPO = 'AgenteMobil';
const GITHUB_API_URL = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases/latest`;

export interface UpdateInfo {
  hasUpdate: boolean;
  latestVersion: string;
  currentVersion: string;
  apkUrl: string | null;
  releaseNotes: string;
}

/**
 * Compara versiones tipo "1.2.3" vs "1.3.0".
 * Devuelve true si remoteVersion es más nueva que currentVersion.
 */
function isNewerVersion(remoteVersion: string, currentVersion: string): boolean {
  const clean = (v: string) => v.replace(/^v/i, '').split('.').map(Number);
  const remote = clean(remoteVersion);
  const current = clean(currentVersion);

  for (let i = 0; i < Math.max(remote.length, current.length); i++) {
    const r = remote[i] || 0;
    const c = current[i] || 0;
    if (r > c) return true;
    if (r < c) return false;
  }
  return false;
}

/**
 * Revisa el último release publicado en GitHub y lo compara
 * con la versión instalada (de package.json / build.gradle).
 *
 * Solo aplica en Android, ya que el flujo de instalar APK manualmente
 * no existe en iOS (ahí dependes de App Store / TestFlight).
 */
export async function checkForUpdate(): Promise<UpdateInfo> {
  const currentVersion = DeviceInfo.getVersion(); // ej: "1.4.0"

  if (Platform.OS !== 'android') {
    return {
      hasUpdate: false,
      latestVersion: currentVersion,
      currentVersion,
      apkUrl: null,
      releaseNotes: '',
    };
  }

  const response = await fetch(GITHUB_API_URL, {
    headers: { Accept: 'application/vnd.github+json' },
  });

  if (!response.ok) {
    throw new Error(`No se pudo consultar GitHub Releases: ${response.status}`);
  }

  const release = await response.json();
  const latestVersion: string = release.tag_name; // ej: "v1.5.0"

  // Busca el asset .apk dentro del release (debes subirlo manualmente al publicar)
  const apkAsset = (release.assets || []).find((a: any) => a.name.endsWith('.apk'));

  const hasUpdate = isNewerVersion(latestVersion, currentVersion);

  return {
    hasUpdate,
    latestVersion,
    currentVersion,
    apkUrl: apkAsset ? apkAsset.browser_download_url : null,
    releaseNotes: release.body || '',
  };
}
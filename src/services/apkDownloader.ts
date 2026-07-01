import { NativeModules, PermissionsAndroid, Platform } from 'react-native';
// Necesitas: yarn add react-native-fs
import RNFS from 'react-native-fs';

const { ApkInstaller } = NativeModules;

interface DownloadProgress {
  bytesWritten: number;
  contentLength: number;
  percent: number;
}

/**
 * Descarga el APK a almacenamiento interno de la app (no requiere
 * permisos de almacenamiento porque no toca la SD pública).
 */
export async function downloadApk(
  apkUrl: string,
  onProgress?: (p: DownloadProgress) => void
): Promise<string> {
  const destPath = `${RNFS.DocumentDirectoryPath}/update.apk`;

  // Si ya existe un APK viejo de un intento anterior, lo borramos
  const exists = await RNFS.exists(destPath);
  if (exists) {
    await RNFS.unlink(destPath);
  }

  const { promise } = RNFS.downloadFile({
    fromUrl: apkUrl,
    toFile: destPath,
    progress: (res) => {
      if (onProgress) {
        onProgress({
          bytesWritten: res.bytesWritten,
          contentLength: res.contentLength,
          percent: res.contentLength
            ? Math.round((res.bytesWritten / res.contentLength) * 100)
            : 0,
        });
      }
    },
    progressDivider: 5, // dispara el callback cada 5% para no saturar el puente JS-nativo
  });

  const result = await promise;

  if (result.statusCode !== 200) {
    throw new Error(`Falló la descarga del APK (status ${result.statusCode})`);
  }

  return destPath;
}

/**
 * Verifica permiso de "instalar apps desconocidas" y, si falta,
 * abre la pantalla de ajustes para que el usuario lo active.
 * Devuelve true si ya se puede instalar directamente.
 */
export async function ensureInstallPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') return false;

  const allowed = await ApkInstaller.canRequestPackageInstalls();
  if (!allowed) {
    await ApkInstaller.openInstallPermissionSettings();
    return false; // el usuario debe volver a intentar tras activar el permiso
  }
  return true;
}

/**
 * Lanza el instalador del sistema con el APK ya descargado.
 */
export async function installApk(filePath: string): Promise<void> {
  await ApkInstaller.installApk(filePath);
}
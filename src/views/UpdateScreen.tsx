import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { checkForUpdate, UpdateInfo } from '../services/updateChecker';
import {
  downloadApk,
  ensureInstallPermission,
  installApk,
} from '../services/apkDownloader';

type Status = 'idle' | 'checking' | 'available' | 'downloading' | 'ready' | 'error';

export default function UpdateModal() {
  const [status, setStatus] = useState<Status>('idle');
  const [updateInfo, setUpdateInfo] = useState<UpdateInfo | null>(null);
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    runCheck();
  }, []);

  async function runCheck() {
    try {
      setStatus('checking');
      const info = await checkForUpdate();
      setUpdateInfo(info);
      if (info.hasUpdate && info.apkUrl) {
        setStatus('available');
        setVisible(true);
      } else {
        setStatus('idle');
      }
    } catch (e: any) {
      // Si falla la revisión (sin internet, GitHub caído, etc.) no molestamos al usuario
      setStatus('idle');
    }
  }

  async function handleUpdate() {
    if (!updateInfo?.apkUrl) return;

    try {
      const canInstall = await ensureInstallPermission();
      if (!canInstall) {
        setErrorMsg('Activa el permiso de "instalar apps desconocidas" y vuelve a intentar.');
        setStatus('error');
        return;
      }

      setStatus('downloading');
      const filePath = await downloadApk(updateInfo.apkUrl, (p) => {
        setProgress(p.percent);
      });

      setStatus('ready');
      await installApk(filePath);
      // A partir de aquí Android toma el control con su propia pantalla de instalación
    } catch (e: any) {
      setErrorMsg(e.message || 'Error desconocido al actualizar');
      setStatus('error');
    }
  }

  if (!visible) return null;

  return (
    <Modal transparent animationType="fade" visible={visible}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>Nueva actualización disponible</Text>
          <Text style={styles.version}>
            {updateInfo?.currentVersion} → {updateInfo?.latestVersion}
          </Text>

          {!!updateInfo?.releaseNotes && (
            <Text style={styles.notes} numberOfLines={4}>
              {updateInfo.releaseNotes}
            </Text>
          )}

          {status === 'downloading' && (
            <View style={styles.progressRow}>
              <ActivityIndicator size="small" />
              <Text style={styles.progressText}>Descargando… {progress}%</Text>
            </View>
          )}

          {status === 'error' && <Text style={styles.error}>{errorMsg}</Text>}

          <View style={styles.buttons}>
            {status !== 'downloading' && (
              <TouchableOpacity onPress={() => setVisible(false)} style={styles.secondaryBtn}>
                <Text style={styles.secondaryBtnText}>Más tarde</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              onPress={handleUpdate}
              style={styles.primaryBtn}
              disabled={status === 'downloading'}
            >
              <Text style={styles.primaryBtnText}>
                {status === 'downloading' ? 'Descargando…' : 'Actualizar ahora'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    width: '85%',
    backgroundColor: '#1e1e1e',
    borderRadius: 16,
    padding: 20,
  },
  title: { color: '#fff', fontSize: 18, fontWeight: '600', marginBottom: 4 },
  version: { color: '#9ca3af', fontSize: 13, marginBottom: 12 },
  notes: { color: '#d1d5db', fontSize: 13, marginBottom: 16 },
  progressRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  progressText: { color: '#fff', marginLeft: 8 },
  error: { color: '#f87171', fontSize: 13, marginBottom: 12 },
  buttons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
  secondaryBtn: { paddingVertical: 10, paddingHorizontal: 14 },
  secondaryBtnText: { color: '#9ca3af', fontSize: 14 },
  primaryBtn: {
    backgroundColor: '#6366f1',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  primaryBtnText: { color: '#fff', fontWeight: '600' },
});
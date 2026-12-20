import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import type { RiwayahBackup } from '../types';
import {
  createRiwayahBackupData,
  restoreRiwayahBackupData,
} from './offlineEditionStorage';

export async function exportRiwayahBackup(): Promise<void> {
  const backup = await createRiwayahBackupData();
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const file = new File(Paths.cache, `riwayah-backup-${timestamp}.json`);
  file.create({ overwrite: true });
  await file.write(JSON.stringify(backup));

  if (!(await Sharing.isAvailableAsync())) {
    throw new Error('File sharing is not available on this device.');
  }

  await Sharing.shareAsync(file.uri, {
    dialogTitle: 'Save or share your Riwayah backup',
    mimeType: 'application/json',
    UTI: 'public.json',
  });
}

export async function importRiwayahBackup(): Promise<RiwayahBackup | null> {
  const selection = await DocumentPicker.getDocumentAsync({
    type: ['application/json', 'text/json'],
    copyToCacheDirectory: true,
    multiple: false,
  });
  if (selection.canceled) return null;

  const asset = selection.assets[0];
  if (!asset) throw new Error('No backup file was selected.');

  let contents: string;
  try {
    contents = await new File(asset.uri).text();
  } catch (cause) {
    throw new Error(
      cause instanceof Error
        ? `Could not read the selected backup: ${cause.message}`
        : 'Could not read the selected backup file.',
    );
  }

  let payload: unknown;
  try {
    payload = JSON.parse(contents);
  } catch {
    throw new Error('The selected file is not valid backup JSON.');
  }

  return restoreRiwayahBackupData(payload);
}

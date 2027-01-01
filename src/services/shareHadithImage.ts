import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

export async function shareHadithImage(
  imageUri: string,
  title: string,
): Promise<void> {
  if (Platform.OS === 'web') {
    throw new Error('Sharing a hadith image is supported on Android and iOS.');
  }
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error('File sharing is not available on this device.');
  }

  await Sharing.shareAsync(imageUri, {
    dialogTitle: `Share ${title}`,
    mimeType: 'image/png',
    UTI: 'public.png',
  });
}

import { Linking } from 'react-native';

export const SUPPORT_EMAIL = 'riwayahsupport@gmail.com';

export async function openSupportEmail(): Promise<void> {
  await Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=Riwayah%20Support`);
}

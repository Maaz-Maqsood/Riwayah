import * as Clipboard from 'expo-clipboard';

export function copyTextToClipboard(text: string): Promise<boolean> {
  return Clipboard.setStringAsync(text);
}

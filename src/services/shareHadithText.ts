import { Share } from 'react-native';

export async function shareHadithText(
  text: string,
  title: string,
): Promise<boolean> {
  const result = await Share.share(
    { message: text, title },
    { dialogTitle: title },
  );
  return result.action !== Share.dismissedAction;
}

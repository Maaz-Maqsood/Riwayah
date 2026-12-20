import {
  StyleSheet,
  Text as NativeText,
  type TextProps,
  type TextStyle,
} from 'react-native';
import { useTheme } from '../theme';
import { getFontFamily } from '../utils/fontOptions';

export function AppText({ style, ...props }: TextProps) {
  const { readerFontSize, fontSelection } = useTheme();
  const flattenedStyle = StyleSheet.flatten(style) ?? {};
  const scale = readerFontSize / 16;
  const englishFont = getFontFamily('english', fontSelection.english);
  const appStyle: TextStyle = {
    ...flattenedStyle,
    ...(typeof flattenedStyle.fontSize === 'number'
      ? { fontSize: flattenedStyle.fontSize * scale }
      : {}),
    ...(typeof flattenedStyle.lineHeight === 'number'
      ? { lineHeight: flattenedStyle.lineHeight * scale }
      : {}),
    ...(flattenedStyle.fontFamily || !englishFont
      ? {}
      : { fontFamily: englishFont }),
  };

  return <NativeText {...props} style={appStyle} />;
}

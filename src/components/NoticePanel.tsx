import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText as Text } from './AppText';
import { AppIcon } from './AppIcon';
import { useTheme, type ThemeColors } from '../theme';

export function NoticePanel({
  title,
  message,
  actionLabel,
  onAction,
}: {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.panel}>
      <View style={styles.heading}>
        <View style={styles.iconWrap}>
          <AppIcon name="circle-alert" size={16} color={colors.error} />
        </View>
        <Text style={styles.title}>{title}</Text>
      </View>
      <Text style={styles.message}>{message}</Text>
      {actionLabel && onAction && (
        <Pressable
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
          onPress={onAction}
        >
          <Text style={styles.buttonText}>{actionLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    panel: {
      marginHorizontal: 18,
      marginTop: 15,
      padding: 18,
      backgroundColor: colors.white,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.line,
    },
    heading: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 9,
      marginBottom: 8,
    },
    iconWrap: {
      width: 30,
      height: 30,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 10,
      backgroundColor: colors.soft,
    },
    title: {
      flex: 1,
      color: colors.ink,
      fontSize: 16,
      fontWeight: '700',
    },
    message: { color: colors.muted, fontSize: 13, lineHeight: 20 },
    button: {
      alignSelf: 'flex-start',
      marginTop: 13,
      minHeight: 44,
      justifyContent: 'center',
      borderRadius: 9,
      backgroundColor: colors.paleGreen,
      paddingHorizontal: 14,
      paddingVertical: 10,
    },
    buttonText: { color: colors.green, fontWeight: '700', fontSize: 12 },
    pressed: { opacity: 0.75 },
  });
}

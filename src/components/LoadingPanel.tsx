import { useMemo } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { AppText as Text } from './AppText';
import { useTheme, type ThemeColors } from '../theme';

export function LoadingPanel({
  label,
  hint,
}: {
  label: string;
  hint?: string;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.panel}>
      <ActivityIndicator color={colors.green} size={hint ? 'large' : 'small'} />
      <Text style={styles.label}>{label}</Text>
      {hint && <Text style={styles.hint}>{hint}</Text>}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    panel: {
      flex: 1,
      minHeight: 140,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
    },
    label: { color: colors.muted, fontSize: 12 },
    hint: { color: colors.muted, fontSize: 11, marginTop: 3 },
  });
}

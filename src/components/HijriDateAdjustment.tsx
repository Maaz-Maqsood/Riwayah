import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText as Text } from './AppText';
import {
  MAX_HIJRI_DATE_OFFSET,
  MIN_HIJRI_DATE_OFFSET,
  type ThemeColors,
} from '../theme';

export function HijriDateAdjustment({
  offset,
  onChange,
  colors,
}: {
  offset: number;
  onChange: (offset: number) => void;
  colors: ThemeColors;
}) {
  const styles = useMemo(() => createStyles(colors), [colors]);
  const formattedOffset =
    offset > 0 ? `+${offset}` : String(offset);
  const offsetUnit = Math.abs(offset) === 1 ? 'day' : 'days';

  return (
    <View style={styles.container}>
      <View style={styles.copy}>
        <Text style={styles.title}>Hijri date adjustment</Text>
        <Text style={styles.description}>
          Adjust the displayed date by up to two days for local moon sighting.
        </Text>
      </View>
      <View style={styles.stepper}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Move Hijri date one day earlier"
          accessibilityState={{ disabled: offset <= MIN_HIJRI_DATE_OFFSET }}
          disabled={offset <= MIN_HIJRI_DATE_OFFSET}
          onPress={() => onChange(offset - 1)}
          style={({ pressed }) => [
            styles.stepButton,
            offset <= MIN_HIJRI_DATE_OFFSET && styles.stepButtonDisabled,
            pressed && styles.stepButtonPressed,
          ]}
        >
          <Text style={styles.stepButtonText}>−</Text>
        </Pressable>
        <Text style={styles.offset}>
          {formattedOffset} {offsetUnit}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Move Hijri date one day later"
          accessibilityState={{ disabled: offset >= MAX_HIJRI_DATE_OFFSET }}
          disabled={offset >= MAX_HIJRI_DATE_OFFSET}
          onPress={() => onChange(offset + 1)}
          style={({ pressed }) => [
            styles.stepButton,
            offset >= MAX_HIJRI_DATE_OFFSET && styles.stepButtonDisabled,
            pressed && styles.stepButtonPressed,
          ]}
        >
          <Text style={styles.stepButtonText}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    copy: { flex: 1 },
    title: { color: colors.ink, fontSize: 14, fontWeight: '700' },
    description: {
      color: colors.muted,
      fontSize: 12,
      lineHeight: 18,
      marginTop: 3,
    },
    stepper: { flexDirection: 'row', alignItems: 'center', gap: 7 },
    stepButton: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 11,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.white,
    },
    stepButtonDisabled: { opacity: 0.4 },
    stepButtonPressed: { backgroundColor: colors.paleGreen },
    stepButtonText: { color: colors.green, fontSize: 20, lineHeight: 24 },
    offset: {
      minWidth: 46,
      color: colors.ink,
      fontSize: 12,
      fontWeight: '700',
      textAlign: 'center',
    },
  });
}

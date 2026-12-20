import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText as Text } from './AppText';
import { AppIcon } from './AppIcon';
import { useTheme, type ThemeColors } from '../theme';
import type { Chapter } from '../types';

export function ChapterRow({
  chapter,
  index,
  onPress,
}: {
  chapter: Chapter;
  index: number;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.number}>
        <Text style={styles.numberText}>
          {String(index + 1).padStart(2, '0')}
        </Text>
      </View>
      <View style={styles.copy}>
        <Text style={styles.name}>{chapter.name}</Text>
        <Text style={styles.range}>
          {chapter.first !== undefined && chapter.last !== undefined
            ? `Narrations ${chapter.first}–${chapter.last}`
            : `${chapter.count} narrations`}
        </Text>
      </View>
      <View style={styles.count}>
        <Text style={styles.countText}>{chapter.count}</Text>
      </View>
      <AppIcon name="chevron-right" size={18} color={colors.muted} />
    </Pressable>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    card: {
      minHeight: 75,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical: 11,
      borderRadius: 15,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.white,
    },
    pressed: { opacity: 0.75 },
    number: {
      width: 38,
      height: 42,
      borderRadius: 12,
      backgroundColor: colors.paleGreen,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 11,
    },
    numberText: { color: colors.green, fontWeight: '800', fontSize: 11 },
    copy: { flex: 1 },
    name: {
      color: colors.ink,
      fontWeight: '700',
      fontSize: 13,
      lineHeight: 19,
    },
    range: { color: colors.muted, fontSize: 9, marginTop: 4 },
    count: {
      minWidth: 28,
      paddingHorizontal: 5,
      paddingVertical: 5,
      alignItems: 'center',
      borderRadius: 8,
      backgroundColor: colors.soft,
    },
    countText: { color: colors.green, fontSize: 9, fontWeight: '700' },
  });
}

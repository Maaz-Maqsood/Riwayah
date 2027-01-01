import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText as Text } from './AppText';
import { AnimatedPressable } from './AnimatedPressable';
import { AppIcon, type AppIconName } from './AppIcon';
import { useTheme, type ThemeColors } from '../theme';
import type { Tab } from '../types';

const tabContent: Record<Tab, { label: string; icon: AppIconName }> = {
  library: { label: 'Library', icon: 'library' },
  reader: { label: 'Read', icon: 'book-open' },
  saved: { label: 'Saved', icon: 'bookmark' },
  downloads: { label: 'Downloads', icon: 'download' },
  about: { label: 'About', icon: 'info' },
};

export function TabButton({
  tab,
  active,
  badge,
  onPress,
}: {
  tab: Tab;
  active: boolean;
  badge?: number;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const content = tabContent[tab];
  return (
    <AnimatedPressable
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={styles.tabButton}
    >
      <View style={[styles.glyphWrap, active && styles.glyphWrapActive]}>
        <AppIcon
          name={content.icon}
          size={20}
          color={active ? colors.green : colors.muted}
          fill={active && tab === 'saved' ? colors.green : 'none'}
          strokeWidth={active ? 2 : 1.7}
        />
        {!!badge && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badge > 9 ? '9+' : badge}</Text>
          </View>
        )}
      </View>
      <Text style={[styles.label, active && styles.labelActive]}>
        {content.label}
      </Text>
    </AnimatedPressable>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    tabButton: {
      width: '20%',
      minHeight: 48,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
    },
    glyphWrap: { height: 25, justifyContent: 'center' },
    glyphWrapActive: {
      width: 46,
      height: 28,
      alignItems: 'center',
      borderRadius: 11,
      backgroundColor: colors.paleGreen,
    },
    label: { color: colors.muted, fontSize: 10, fontWeight: '600' },
    labelActive: { color: colors.green, fontWeight: '800' },
    badge: {
      position: 'absolute',
      top: -3,
      right: -4,
      minWidth: 14,
      height: 14,
      paddingHorizontal: 3,
      borderRadius: 7,
      backgroundColor: colors.greenDark,
      alignItems: 'center',
      justifyContent: 'center',
    },
    badgeText: { color: colors.onGreen, fontSize: 9, fontWeight: '800' },
  });
}

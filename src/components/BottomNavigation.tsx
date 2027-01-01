import { useMemo } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useTheme, type ThemeColors } from '../theme';
import type { Tab } from '../types';
import { TabButton } from './TabButton';

export function BottomNavigation({
  activeTab,
  savedCount,
  onChangeTab,
}: {
  activeTab: Tab;
  savedCount: number;
  onChangeTab: (tab: Tab) => void;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.bottomBar}>
      <TabButton
        tab="library"
        active={activeTab === 'library'}
        onPress={() => onChangeTab('library')}
      />
      <TabButton
        tab="reader"
        active={activeTab === 'reader'}
        onPress={() => onChangeTab('reader')}
      />
      <TabButton
        tab="saved"
        active={activeTab === 'saved'}
        badge={savedCount}
        onPress={() => onChangeTab('saved')}
      />
      <TabButton
        tab="downloads"
        active={activeTab === 'downloads'}
        onPress={() => onChangeTab('downloads')}
      />
      <TabButton
        tab="about"
        active={activeTab === 'about'}
        onPress={() => onChangeTab('about')}
      />
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    bottomBar: {
      height: 72,
      marginHorizontal: 12,
      marginBottom: 8,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-around',
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: 22,
      backgroundColor: colors.white,
      paddingHorizontal: 3,
      paddingBottom: Platform.OS === 'android' ? 2 : 5,
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 12,
      elevation: 5,
    },
  });
}

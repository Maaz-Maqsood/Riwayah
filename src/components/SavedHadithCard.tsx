import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText as Text } from './AppText';
import { AppIcon } from './AppIcon';
import { useTheme, type ThemeColors } from '../theme';
import type { SavedHadith } from '../types';
import { getHadithFontFamily } from '../utils/getHadithFontFamily';

export function SavedHadithCard({
  item,
  folderNames,
  onPress,
  onManageFolders,
}: {
  item: SavedHadith;
  folderNames: string[];
  onPress: () => void;
  onManageFolders: () => void;
}) {
  const { colors, fontSelection } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const language = item.edition.language;
  const normalizedLanguage = language.toLowerCase();
  const fontFamily = getHadithFontFamily(language, fontSelection);
  const isArabic = normalizedLanguage.includes('arabic');
  const isUrdu =
    normalizedLanguage.includes('urdu') &&
    !normalizedLanguage.includes('roman');

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [styles.cardContent, pressed && styles.pressed]}
      >
        <Text style={styles.book}>{item.book.name}</Text>
        <Text
          numberOfLines={3}
          style={[
            styles.text,
            isArabic && styles.arabicText,
            isUrdu && styles.urduText,
            {
              ...(fontFamily ? { fontFamily } : {}),
              fontSize: isArabic ? 19 : isUrdu ? 18 : 13,
              lineHeight: isArabic ? 34 : isUrdu ? 38 : 21,
            },
          ]}
        >
          {item.hadith.text}
        </Text>
        <View style={styles.footer}>
          <Text style={styles.reference}>
            HADITH {item.hadith.hadithnumber}
          </Text>
          <View style={styles.open}>
            <Text style={styles.openText}>READ</Text>
            <AppIcon name="arrow-right" size={13} color={colors.green} />
          </View>
        </View>
      </Pressable>
      <View style={styles.organizationRow}>
        <View style={styles.folderNames}>
          {folderNames.length ? (
            folderNames.map((name, index) => (
              <View key={`${name}-${index}`} style={styles.folderBadge}>
                <AppIcon name="folder" size={11} color={colors.green} />
                <Text numberOfLines={1} style={styles.folderBadgeText}>
                  {name}
                </Text>
              </View>
            ))
          ) : (
            <Text style={styles.unfiled}>Not in a folder</Text>
          )}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Organize this hadith into folders"
          onPress={onManageFolders}
          style={({ pressed }) => [
            styles.organizeButton,
            pressed && styles.pressed,
          ]}
        >
          <AppIcon name="folder-plus" size={14} color={colors.green} />
          <Text style={styles.organizeText}>Organize</Text>
        </Pressable>
      </View>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    card: {
      overflow: 'hidden',
      borderRadius: 15,
      backgroundColor: colors.white,
      borderWidth: 1,
      borderColor: colors.line,
    },
    cardContent: { padding: 16 },
    pressed: { opacity: 0.75 },
    book: {
      color: colors.green,
      fontSize: 12,
      fontWeight: '800',
      marginBottom: 8,
    },
    text: { color: colors.ink, fontSize: 13, lineHeight: 21 },
    arabicText: {
      fontFamily: 'Amiri',
      fontSize: 19,
      lineHeight: 34,
      textAlign: 'right',
      writingDirection: 'rtl',
    },
    urduText: {
      fontFamily: 'Beaconhouse Nastaliq',
      fontSize: 18,
      lineHeight: 38,
      textAlign: 'right',
      writingDirection: 'rtl',
    },
    footer: {
      borderTopWidth: 1,
      borderColor: colors.line,
      marginTop: 12,
      paddingTop: 10,
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    reference: { color: colors.muted, fontSize: 10, fontWeight: '700' },
    open: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    openText: {
      color: colors.green,
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 0.8,
    },
    organizationRow: {
      minHeight: 48,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 13,
      borderTopWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.paper,
    },
    folderNames: {
      flex: 1,
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 5,
      paddingVertical: 6,
    },
    folderBadge: {
      maxWidth: 125,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 7,
      paddingVertical: 4,
      borderRadius: 8,
      backgroundColor: colors.paleGreen,
    },
    folderBadgeText: {
      flexShrink: 1,
      color: colors.green,
      fontSize: 10,
      fontWeight: '700',
    },
    unfiled: { color: colors.muted, fontSize: 11 },
    organizeButton: {
      minHeight: 44,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 8,
    },
    organizeText: { color: colors.green, fontSize: 11, fontWeight: '700' },
  });
}

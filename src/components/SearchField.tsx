import { useMemo, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type KeyboardTypeOptions,
} from 'react-native';
import { AppIcon } from './AppIcon';
import { useTheme, type ThemeColors } from '../theme';
import { getFontFamily } from '../utils/fontOptions';

export function SearchField({
  label,
  placeholder,
  value,
  onChangeText,
  onSubmitEditing,
  keyboardType,
  variant = 'library',
}: {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (value: string) => void;
  onSubmitEditing?: () => void;
  keyboardType?: KeyboardTypeOptions;
  variant?: 'library' | 'reader' | 'embedded';
}) {
  const { colors, readerFontSize, fontSelection } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const englishFont = getFontFamily('english', fontSelection.english);
  const [focused, setFocused] = useState(false);

  return (
    <View
      style={[
        styles.searchBox,
        focused && styles.searchBoxFocused,
        variant === 'reader' && styles.readerSearchBox,
        variant === 'embedded' && styles.embeddedSearchBox,
      ]}
    >
      <AppIcon
        name="search"
        size={18}
        color={colors.green}
        style={styles.searchGlyph}
      />
      <TextInput
        accessibilityLabel={label}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onSubmitEditing={onSubmitEditing}
        keyboardType={keyboardType}
        returnKeyType="search"
        selectionColor={colors.green}
        style={[
          styles.searchInput,
          englishFont ? { fontFamily: englishFont } : undefined,
          { fontSize: (14 * readerFontSize) / 16 },
        ]}
      />
      {value.length > 0 && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          onPress={() => onChangeText('')}
          hitSlop={8}
          style={styles.clearButton}
        >
          <AppIcon
            name="close"
            size={17}
            color={colors.muted}
          />
        </Pressable>
      )}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    searchBox: {
      height: 48,
      marginHorizontal: 16,
      marginBottom: 12,
      paddingHorizontal: 13,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.white,
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: 13,
    },
    searchBoxFocused: {
      borderColor: colors.green,
      backgroundColor: colors.white,
    },
    readerSearchBox: {
      height: 46,
      marginTop: 3,
      paddingHorizontal: 11,
      marginBottom: 0,
      borderRadius: 12,
    },
    embeddedSearchBox: {
      marginHorizontal: 0,
      marginBottom: 0,
    },
    searchGlyph: { marginRight: 9 },
    searchInput: {
      flex: 1,
      color: colors.ink,
      fontSize: 14,
      paddingVertical: 0,
    },
    clearButton: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
}

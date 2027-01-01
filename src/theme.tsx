import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { PropsWithChildren } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import {
  getAppSetting,
  getSavedThemePreference,
  saveAppSetting,
} from './services/offlineEditionStorage';
import {
  defaultFontSelection,
  fontLanguages,
  isFontOptionId,
} from './utils/fontOptions';
import type { FontLanguage } from './utils/fontOptions';
import type { AppSettingBackup } from './types';

export type ThemeColors = {
  ink: string;
  muted: string;
  green: string;
  greenDark: string;
  onGreen: string;
  paleGreen: string;
  gold: string;
  paper: string;
  white: string;
  line: string;
  error: string;
  soft: string;
  shadow: string;
};

export type ThemeId =
  | 'midnight'
  | 'forest'
  | 'ocean'
  | 'parchment'
  | 'plum'
  | 'royalBlue'
  | 'highContrast';

type ThemeOption = {
  id: ThemeId;
  label: string;
  description: string;
  dark: boolean;
  colors: ThemeColors;
};

export const themeOptions: ThemeOption[] = [
  {
    id: 'forest',
    label: 'Emerald Green',
    description: 'Classic Islamic green with golden accents',
    dark: false,
    colors: {
      ink: '#172B20',
      muted: '#5D6C61',
      green: '#176B4B',
      greenDark: '#124F38',
      onGreen: '#FFFFFF',
      paleGreen: '#E0EEE5',
      gold: '#76541F',
      paper: '#F5F8F3',
      white: '#FFFFFF',
      line: '#DFE8DF',
      error: '#A8443C',
      soft: '#EAF2EB',
      shadow: '#163B2D',
    },
  },
  {
    id: 'royalBlue',
    label: 'Royal Blue',
    description: 'Deep navy with elegant golden accents',
    dark: true,
    colors: {
      ink: '#EDF2FA',
      muted: '#A0AEC2',
      green: '#91B9E8',
      greenDark: '#203A5B',
      onGreen: '#FFFFFF',
      paleGreen: '#233B59',
      gold: '#E7C77B',
      paper: '#0D1728',
      white: '#18263B',
      line: '#2C3D55',
      error: '#FF9C90',
      soft: '#1B2B42',
      shadow: '#050B14',
    },
  },
  {
    id: 'parchment',
    label: 'Sand Beige',
    description: 'Warm traditional parchment and earthy tones',
    dark: false,
    colors: {
      ink: '#30271F',
      muted: '#6B6257',
      green: '#87613D',
      greenDark: '#62452D',
      onGreen: '#FFFFFF',
      paleGreen: '#EDE2D0',
      gold: '#76541F',
      paper: '#F5EEDF',
      white: '#FFFCF5',
      line: '#E6DAC7',
      error: '#A8443C',
      soft: '#F0E7D8',
      shadow: '#45321F',
    },
  },
  {
    id: 'plum',
    label: 'Royal Purple',
    description: 'Elegant violet with warm golden highlights',
    dark: true,
    colors: {
      ink: '#F4EEF8',
      muted: '#B5A8C0',
      green: '#C5A0E2',
      greenDark: '#50335F',
      onGreen: '#FFFFFF',
      paleGreen: '#3D2C49',
      gold: '#E8C882',
      paper: '#191320',
      white: '#271E30',
      line: '#403248',
      error: '#FF9C9C',
      soft: '#30243A',
      shadow: '#08060A',
    },
  },
  {
    id: 'midnight',
    label: 'Midnight Black',
    description: 'Premium black with luxurious gold accents',
    dark: true,
    colors: {
      ink: '#F2F0E9',
      muted: '#AAA69C',
      green: '#D8BA73',
      greenDark: '#574522',
      onGreen: '#FFFFFF',
      paleGreen: '#3A3020',
      gold: '#E5C477',
      paper: '#101012',
      white: '#1C1C20',
      line: '#34343A',
      error: '#FF9C90',
      soft: '#29251E',
      shadow: '#000000',
    },
  },
  {
    id: 'ocean',
    label: 'Ocean Teal',
    description: 'Fresh turquoise with clean white surfaces',
    dark: false,
    colors: {
      ink: '#16302F',
      muted: '#576D69',
      green: '#147C78',
      greenDark: '#105D59',
      onGreen: '#FFFFFF',
      paleGreen: '#D9EFEB',
      gold: '#76541F',
      paper: '#F0F8F6',
      white: '#FFFFFF',
      line: '#DCEAE6',
      error: '#A8443C',
      soft: '#E6F2EF',
      shadow: '#163B38',
    },
  },
  {
    id: 'highContrast',
    label: 'High Contrast',
    description: 'Pure black and white with maximum contrast',
    dark: false,
    colors: {
      ink: '#000000',
      muted: '#000000',
      green: '#000000',
      greenDark: '#000000',
      onGreen: '#FFFFFF',
      paleGreen: '#FFFFFF',
      gold: '#000000',
      paper: '#FFFFFF',
      white: '#FFFFFF',
      line: '#000000',
      error: '#000000',
      soft: '#FFFFFF',
      shadow: '#000000',
    },
  },
];

export const readerFontSizes = [12, 14, 16, 18, 20, 22] as const;
export type ReaderFontSize = (typeof readerFontSizes)[number];
export const MIN_HIJRI_DATE_OFFSET = -2;
export const MAX_HIJRI_DATE_OFFSET = 2;

type ThemeContextValue = {
  colors: ThemeColors;
  dark: boolean;
  theme: ThemeId;
  readerFontSize: ReaderFontSize;
  reduceMotion: boolean;
  showHadithGrades: boolean;
  fontSelection: Record<FontLanguage, string>;
  hijriDateOffset: number;
  settingsError: string;
  setTheme: (theme: ThemeId) => void;
  setReaderFontSize: (size: ReaderFontSize) => void;
  setReduceMotion: (enabled: boolean) => void;
  setShowHadithGrades: (enabled: boolean) => void;
  setFontSelection: (language: FontLanguage, fontId: string) => void;
  setHijriDateOffset: (offset: number) => void;
  applyRestoredSettings: (settings: AppSettingBackup[]) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: PropsWithChildren) {
  const [theme, setThemeState] = useState<ThemeId>('midnight');
  const [readerFontSize, setReaderFontSizeState] =
    useState<ReaderFontSize>(16);
  const [reduceMotion, setReduceMotionState] = useState(false);
  const [showHadithGrades, setShowHadithGradesState] = useState(true);
  const [fontSelection, setFontSelectionState] =
    useState(defaultFontSelection);
  const [hijriDateOffset, setHijriDateOffsetState] = useState(0);
  const [settingsError, setSettingsError] = useState('');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    const loadSettings = async () => {
      try {
        const [
          savedTheme,
          legacyDark,
          fontSize,
          motion,
          grades,
          dateOffset,
          ...savedFonts
        ] = await Promise.all([
          getAppSetting('appearance_theme'),
          getSavedThemePreference(),
          getAppSetting('reader_font_size'),
          getAppSetting('reduce_motion'),
          getAppSetting('show_hadith_grades'),
          getAppSetting('hijri_date_offset'),
          ...fontLanguages.map((language) =>
            getAppSetting(`font_${language}`),
          ),
        ]);

        if (!active) return;
        if (isThemeId(savedTheme)) {
          setThemeState(savedTheme);
        } else if (legacyDark !== null) {
          setThemeState(legacyDark ? 'midnight' : 'parchment');
        }
        const parsedFontSize = Number(fontSize);
        if (isReaderFontSize(parsedFontSize)) {
          setReaderFontSizeState(parsedFontSize);
        }
        if (motion === 'true' || motion === 'false') {
          setReduceMotionState(motion === 'true');
        }
        if (grades === 'true' || grades === 'false') {
          setShowHadithGradesState(grades === 'true');
        }
        const parsedDateOffset = Number(dateOffset);
        if (isHijriDateOffset(parsedDateOffset)) {
          setHijriDateOffsetState(parsedDateOffset);
        }
        setFontSelectionState((current) => {
          const next = { ...current };
          fontLanguages.forEach((language, index) => {
            const fontId = savedFonts[index];
            if (isFontOptionId(language, fontId)) {
              next[language] = fontId;
            }
          });
          return next;
        });
      } catch (cause) {
        if (active) {
          setSettingsError(
            cause instanceof Error
              ? `Could not load preferences: ${cause.message}`
              : 'Could not load saved preferences.',
          );
        }
      } finally {
        if (active) setReady(true);
      }
    };

    void loadSettings();
    return () => {
      active = false;
    };
  }, []);

  const persistSetting = useCallback(
    async (key: string, value: string) => {
      setSettingsError('');
      try {
        await saveAppSetting(key, value);
      } catch (cause) {
        setSettingsError(
          cause instanceof Error
            ? `Could not save this preference: ${cause.message}`
            : 'Could not save this preference on your device.',
        );
      }
    },
    [],
  );

  const setTheme = useCallback(
    (nextTheme: ThemeId) => {
      setThemeState(nextTheme);
      void persistSetting('appearance_theme', nextTheme);
    },
    [persistSetting],
  );
  const setReaderFontSize = useCallback(
    (size: ReaderFontSize) => {
      setReaderFontSizeState(size);
      void persistSetting('reader_font_size', String(size));
    },
    [persistSetting],
  );
  const setReduceMotion = useCallback(
    (enabled: boolean) => {
      setReduceMotionState(enabled);
      void persistSetting('reduce_motion', String(enabled));
    },
    [persistSetting],
  );
  const setShowHadithGrades = useCallback(
    (enabled: boolean) => {
      setShowHadithGradesState(enabled);
      void persistSetting('show_hadith_grades', String(enabled));
    },
    [persistSetting],
  );
  const setFontSelection = useCallback(
    (language: FontLanguage, fontId: string) => {
      if (!isFontOptionId(language, fontId)) return;
      setFontSelectionState((current) => ({
        ...current,
        [language]: fontId,
      }));
      void persistSetting(`font_${language}`, fontId);
    },
    [persistSetting],
  );
  const setHijriDateOffset = useCallback(
    (offset: number) => {
      if (!isHijriDateOffset(offset)) return;
      setHijriDateOffsetState(offset);
      void persistSetting('hijri_date_offset', String(offset));
    },
    [persistSetting],
  );
  const applyRestoredSettings = useCallback(
    (settings: AppSettingBackup[]) => {
      const restored = new Map(
        settings.map(({ key, value }) => [key, value] as const),
      );
      const savedTheme = restored.get('appearance_theme');
      const legacyDark = restored.get('theme');
      if (savedTheme && isThemeId(savedTheme)) {
        setThemeState(savedTheme);
      } else if (legacyDark === 'dark' || legacyDark === 'light') {
        setThemeState(legacyDark === 'dark' ? 'midnight' : 'parchment');
      }

      const fontSize = Number(restored.get('reader_font_size'));
      if (isReaderFontSize(fontSize)) setReaderFontSizeState(fontSize);

      const motion = restored.get('reduce_motion');
      if (motion === 'true' || motion === 'false') {
        setReduceMotionState(motion === 'true');
      }
      const grades = restored.get('show_hadith_grades');
      if (grades === 'true' || grades === 'false') {
        setShowHadithGradesState(grades === 'true');
      }
      const dateOffset = Number(restored.get('hijri_date_offset'));
      if (isHijriDateOffset(dateOffset)) {
        setHijriDateOffsetState(dateOffset);
      }
      setFontSelectionState((current) => {
        const next = { ...current };
        fontLanguages.forEach((language) => {
          const fontId = restored.get(`font_${language}`);
          if (fontId && isFontOptionId(language, fontId)) {
            next[language] = fontId;
          }
        });
        return next;
      });
      setSettingsError('');
    },
    [],
  );
  const selectedTheme =
    themeOptions.find((option) => option.id === theme) ?? themeOptions[0];
  const value = useMemo(
    () => ({
      colors: selectedTheme.colors,
      dark: selectedTheme.dark,
      theme,
      readerFontSize,
      reduceMotion,
      showHadithGrades,
      fontSelection,
      hijriDateOffset,
      settingsError,
      setTheme,
      setReaderFontSize,
      setReduceMotion,
      setShowHadithGrades,
      setFontSelection,
      setHijriDateOffset,
      applyRestoredSettings,
    }),
    [
      readerFontSize,
      reduceMotion,
      selectedTheme,
      setReaderFontSize,
      setReduceMotion,
      setShowHadithGrades,
      setFontSelection,
      setHijriDateOffset,
      applyRestoredSettings,
      fontSelection,
      hijriDateOffset,
      setTheme,
      settingsError,
      showHadithGrades,
      theme,
    ],
  );

  if (!ready) {
    return (
      <View
        style={[
          styles.themeLoading,
          { backgroundColor: selectedTheme.colors.paper },
        ]}
      >
        <ActivityIndicator color={selectedTheme.colors.gold} />
      </View>
    );
  }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

function isThemeId(value: string | null): value is ThemeId {
  return themeOptions.some((option) => option.id === value);
}

function isReaderFontSize(value: number): value is ReaderFontSize {
  return readerFontSizes.some((size) => size === value);
}

function isHijriDateOffset(value: number) {
  return (
    Number.isInteger(value) &&
    value >= MIN_HIJRI_DATE_OFFSET &&
    value <= MAX_HIJRI_DATE_OFFSET
  );
}

const styles = StyleSheet.create({
  themeLoading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) {
    throw new Error('useTheme must be used inside ThemeProvider.');
  }
  return value;
}

import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText as Text } from './AppText';
import { AppIcon } from './AppIcon';
import { useTheme, type ThemeColors } from '../theme';
import { openSupportEmail, SUPPORT_EMAIL } from '../services/openSupportEmail';

export function ContactPanel() {
  const { colors, dark } = useTheme();
  const styles = useMemo(() => createStyles(colors, dark), [colors, dark]);
  const [openingEmail, setOpeningEmail] = useState(false);
  const [error, setError] = useState('');

  const handleEmailPress = async () => {
    setOpeningEmail(true);
    setError('');
    try {
      await openSupportEmail();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? `Could not open your email app: ${cause.message}`
          : `Could not open your email app. Email us at ${SUPPORT_EMAIL}.`,
      );
    } finally {
      setOpeningEmail(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.iconWrap}>
        <AppIcon name="mail" size={22} color={colors.green} />
      </View>
      <Text style={styles.title}>We’re here to help.</Text>
      <Text style={styles.description}>
        Send us your questions, feedback, or suggestions. We’d love to hear from
        you.
      </Text>

      <View style={styles.emailCard}>
        <Text style={styles.emailLabel}>EMAIL SUPPORT</Text>
        <Text selectable style={styles.email}>
          {SUPPORT_EMAIL}
        </Text>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: openingEmail }}
        disabled={openingEmail}
        onPress={handleEmailPress}
        style={({ pressed }) => [
          styles.emailButton,
          openingEmail && styles.disabled,
          pressed && styles.pressed,
        ]}
      >
        <AppIcon name="mail" size={16} color={dark ? colors.ink : colors.white} />
        <Text style={styles.emailButtonText}>
          {openingEmail ? 'Opening email…' : 'Email support'}
        </Text>
      </Pressable>

      {error ? (
        <View accessibilityLiveRegion="polite" style={styles.error}>
          <AppIcon name="circle-alert" size={15} color={colors.error} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}
    </View>
  );
}

function createStyles(colors: ThemeColors, dark: boolean) {
  return StyleSheet.create({
    container: {
      alignItems: 'center',
      paddingTop: 28,
      paddingBottom: 20,
    },
    iconWrap: {
      width: 52,
      height: 52,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 18,
      backgroundColor: colors.paleGreen,
    },
    title: {
      marginTop: 18,
      color: colors.ink,
      fontSize: 20,
      fontWeight: '700',
      textAlign: 'center',
    },
    description: {
      marginTop: 8,
      maxWidth: 300,
      color: colors.muted,
      fontSize: 12,
      lineHeight: 18,
      textAlign: 'center',
    },
    emailCard: {
      width: '100%',
      marginTop: 22,
      paddingHorizontal: 15,
      paddingVertical: 13,
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: 14,
      backgroundColor: colors.white,
    },
    emailLabel: {
      color: colors.muted,
      fontSize: 8,
      fontWeight: '800',
      letterSpacing: 1.4,
    },
    email: {
      marginTop: 5,
      color: colors.ink,
      fontSize: 13,
      fontWeight: '600',
    },
    emailButton: {
      width: '100%',
      minHeight: 46,
      marginTop: 12,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      borderRadius: 13,
      backgroundColor: colors.greenDark,
    },
    emailButtonText: {
      color: dark ? colors.ink : colors.white,
      fontSize: 11,
      fontWeight: '700',
    },
    pressed: { opacity: 0.75 },
    disabled: { opacity: 0.6 },
    error: {
      width: '100%',
      marginTop: 12,
      padding: 11,
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 8,
      borderRadius: 12,
      backgroundColor: colors.soft,
    },
    errorText: {
      flex: 1,
      color: colors.error,
      fontSize: 10,
      lineHeight: 15,
    },
  });
}

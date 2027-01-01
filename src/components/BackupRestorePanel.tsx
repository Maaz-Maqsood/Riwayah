import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText as Text } from './AppText';
import { AppIcon } from './AppIcon';
import { exportRiwayahBackup, importRiwayahBackup } from '../services/riwayahBackup';
import type { RiwayahBackup } from '../types';
import { useTheme, type ThemeColors } from '../theme';

type Feedback = {
  status: 'success' | 'error';
  message: string;
};

export function BackupRestorePanel({
  onRestoreComplete,
}: {
  onRestoreComplete: (backup: RiwayahBackup) => Promise<void>;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [busy, setBusy] = useState<'backup' | 'restore' | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const createBackup = async () => {
    setBusy('backup');
    setFeedback(null);
    try {
      await exportRiwayahBackup();
      setFeedback({
        status: 'success',
        message: 'Backup file is ready to save or share.',
      });
    } catch (cause) {
      setFeedback({
        status: 'error',
        message:
          cause instanceof Error
            ? `Could not create backup: ${cause.message}`
            : 'Could not create the backup file.',
      });
    } finally {
      setBusy(null);
    }
  };

  const restoreBackup = async () => {
    setBusy('restore');
    setFeedback(null);
    try {
      const backup = await importRiwayahBackup();
      if (!backup) return;
      await onRestoreComplete(backup);
      setFeedback({
        status: 'success',
        message:
          'Restore complete. Saved hadith and app settings were merged.',
      });
    } catch (cause) {
      setFeedback({
        status: 'error',
        message:
          cause instanceof Error
            ? `Could not restore backup: ${cause.message}`
            : 'Could not restore the selected backup.',
      });
    } finally {
      setBusy(null);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.description}>
        Create a portable backup of your app settings and saved hadith.
      </Text>
      <View style={styles.notice}>
        <AppIcon name="circle-alert" size={15} color={colors.green} />
        <Text style={styles.noticeText}>
          Saved hadith and app settings are included. Downloaded books are not
          backed up or changed. Restoring merges saved items and applies
          included settings.
        </Text>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: busy !== null }}
        disabled={busy !== null}
        onPress={createBackup}
        style={({ pressed }) => [
          styles.actionButton,
          busy !== null && styles.actionDisabled,
          pressed && styles.actionPressed,
        ]}
      >
        <AppIcon name="download" size={17} color={colors.onGreen} />
        <Text style={styles.primaryActionText}>
          {busy === 'backup' ? 'Preparing backup…' : 'Create backup'}
        </Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: busy !== null }}
        disabled={busy !== null}
        onPress={restoreBackup}
        style={({ pressed }) => [
          styles.actionButton,
          styles.secondaryAction,
          busy !== null && styles.actionDisabled,
          pressed && styles.actionPressed,
        ]}
      >
        <AppIcon name="book-open" size={17} color={colors.green} />
        <Text style={styles.secondaryActionText}>
          {busy === 'restore' ? 'Restoring backup…' : 'Restore from file'}
        </Text>
      </Pressable>

      {feedback ? (
        <View
          accessibilityLiveRegion="polite"
          style={[
            styles.feedback,
            feedback.status === 'error' && styles.feedbackError,
          ]}
        >
          <AppIcon
            name={feedback.status === 'error' ? 'circle-alert' : 'check'}
            size={14}
            color={feedback.status === 'error' ? colors.error : colors.green}
          />
          <Text
            style={[
              styles.feedbackText,
              feedback.status === 'error' && styles.feedbackErrorText,
            ]}
          >
            {feedback.message}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: { paddingTop: 20, paddingBottom: 20 },
    description: {
      color: colors.muted,
      fontSize: 11,
      lineHeight: 17,
      marginBottom: 14,
    },
    notice: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 8,
      padding: 11,
      marginBottom: 15,
      borderRadius: 12,
      backgroundColor: colors.soft,
    },
    noticeText: {
      flex: 1,
      color: colors.ink,
      fontSize: 10,
      lineHeight: 15,
    },
    actionButton: {
      minHeight: 46,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 9,
      borderRadius: 13,
      backgroundColor: colors.greenDark,
      marginBottom: 10,
    },
    secondaryAction: {
      backgroundColor: colors.white,
      borderWidth: 1,
      borderColor: colors.line,
    },
    actionDisabled: { opacity: 0.55 },
    actionPressed: { opacity: 0.75 },
    primaryActionText: {
      color: colors.onGreen,
      fontSize: 12,
      fontWeight: '700',
    },
    secondaryActionText: {
      color: colors.green,
      fontSize: 12,
      fontWeight: '700',
    },
    feedback: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 8,
      padding: 11,
      marginTop: 6,
      borderRadius: 12,
      backgroundColor: colors.paleGreen,
    },
    feedbackError: { backgroundColor: colors.soft },
    feedbackText: {
      flex: 1,
      color: colors.green,
      fontSize: 12,
      lineHeight: 18,
    },
    feedbackErrorText: { color: colors.error },
  });
}

import { useMemo, useRef, useState } from 'react';
import type { ComponentRef } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { captureRef, releaseCapture } from 'react-native-view-shot';
import type { HadithBook, HadithEdition, HadithRecord } from '../types';
import { useTheme, type ThemeColors } from '../theme';
import { getHadithFontFamily } from '../utils/getHadithFontFamily';
import { shareHadithImage } from '../services/shareHadithImage';
import { AppIcon } from './AppIcon';
import { AppText as Text } from './AppText';

const ARTWORK_TEXT = '#FFFDF6';
const ARTWORK_RENDER_SCALE = 2;

export function HadithImageShareModal({
  visible,
  book,
  edition,
  hadith,
  onClose,
  onShared,
  onError,
}: {
  visible: boolean;
  book: HadithBook;
  edition: HadithEdition | null;
  hadith: HadithRecord;
  onClose: () => void;
  onShared: () => void;
  onError: (cause: unknown) => void;
}) {
  const { colors, theme, fontSelection } = useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const accent = theme === 'highContrast' ? colors.white : '#E9C978';
  const styles = useMemo(
    () => createStyles(colors, accent),
    [colors, accent],
  );
  const artworkStyles = useMemo(
    () => createArtworkStyles(colors, accent, 1),
    [colors, accent],
  );
  const captureArtworkStyles = useMemo(
    () => createArtworkStyles(colors, accent, ARTWORK_RENDER_SCALE),
    [colors, accent],
  );
  const artworkRef = useRef<ComponentRef<typeof View> | null>(null);
  const [sharing, setSharing] = useState(false);
  const isRightToLeft = edition?.direction === 'rtl';
  const cardWidth = Math.max(200, Math.min(screenWidth - 48, 420));
  const textFont = getHadithFontFamily(
    edition?.language ?? '',
    fontSelection,
  );
  const referenceText =
    hadith.reference?.book !== undefined
      ? `Book ${hadith.reference.book}`
      : undefined;
  const arabicNumberText =
    hadith.arabicnumber !== undefined
      ? `Arabic number ${hadith.arabicnumber}`
      : undefined;
  const gradeText = hadith.grades?.[0]?.grade
    ? `Grade: ${hadith.grades[0].grade}`
    : undefined;
  const metadataRows = [
    referenceText,
    arabicNumberText,
    gradeText,
  ].filter((value): value is string => value !== undefined);

  const handleClose = () => {
    if (!sharing) onClose();
  };

  const handleShare = async () => {
    const artwork = artworkRef.current;
    if (!artwork) {
      onError(new Error('The hadith image is not ready yet. Please try again.'));
      onClose();
      return;
    }

    setSharing(true);
    let imageUri: string | undefined;
    try {
      imageUri = await captureRef(artwork, {
        format: 'png',
        quality: 1,
        result: 'tmpfile',
      });
      await shareHadithImage(
        imageUri,
        `${book.name} · Hadith ${hadith.hadithnumber}`,
      );
      onShared();
    } catch (cause) {
      onError(cause);
    } finally {
      if (imageUri) releaseCapture(imageUri);
      setSharing(false);
      onClose();
    }
  };

  const renderArtwork = (
    width: number,
    imageStyles: ArtworkStyles,
    isCapture = false,
  ) => (
    <View
      ref={isCapture ? artworkRef : undefined}
      collapsable={false}
      style={[imageStyles.artwork, { width }]}
    >
      <View pointerEvents="none" style={imageStyles.ornamentOuter} />
      <View pointerEvents="none" style={imageStyles.ornamentInner} />
      <View style={imageStyles.artworkHeader}>
        <View style={imageStyles.brandSeal}>
          <View style={imageStyles.brandSealCenter} />
        </View>
        <View>
          <Text style={imageStyles.wordmark}>RIWAYAH</Text>
          <Text style={imageStyles.tagline}>WISDOM FOR EVERY DAY</Text>
        </View>
      </View>
      <View style={imageStyles.goldRule} />
      <View style={imageStyles.captionRow}>
        <Text style={imageStyles.kicker}>THE NARRATION</Text>
        <Text style={imageStyles.hadithNumber}>
          HADITH {hadith.hadithnumber}
        </Text>
      </View>
      <View
        style={[
          imageStyles.quote,
          isRightToLeft && imageStyles.quoteRtl,
        ]}
      >
        <Text
          style={[
            imageStyles.hadithText,
            {
              fontFamily: textFont,
              textAlign: isRightToLeft ? 'right' : 'left',
              writingDirection: isRightToLeft ? 'rtl' : 'ltr',
            },
          ]}
        >
          {hadith.text}
        </Text>
      </View>
      <View style={imageStyles.divider} />
      <Text style={imageStyles.collectionLabel}>COLLECTION</Text>
      <Text style={imageStyles.bookName}>{book.name}</Text>
      {edition ? (
        <Text
          style={[
            imageStyles.editionInfo,
            {
              textAlign: edition.direction === 'rtl' ? 'right' : 'left',
              writingDirection:
                edition.direction === 'rtl' ? 'rtl' : 'ltr',
            },
          ]}
        >
          {edition.language} · {edition.author}
        </Text>
      ) : null}
      {metadataRows.map((row) => (
        <Text key={row} style={imageStyles.metadata}>
          {row}
        </Text>
      ))}
      <View style={imageStyles.artworkFooter}>
        <View style={imageStyles.footerRule} />
        <Text style={imageStyles.source}>JAMIULILM.COM</Text>
      </View>
    </View>
  );

  return (
    <Modal
      animationType="slide"
      onRequestClose={handleClose}
      transparent
      visible={visible}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.headerCopy}>
              <Text style={styles.eyebrow}>A SHAREABLE KEEPSAKE</Text>
              <Text style={styles.title}>Hadith image</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close image preview"
              disabled={sharing}
              onPress={handleClose}
              style={styles.closeButton}
            >
              <AppIcon name="close" size={18} color={colors.muted} />
            </Pressable>
          </View>
          <ScrollView
            style={styles.previewScroll}
            contentContainerStyle={styles.preview}
            showsVerticalScrollIndicator={false}
          >
            {renderArtwork(cardWidth, artworkStyles)}
          </ScrollView>
          <View
            pointerEvents="none"
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={[
              styles.captureArtwork,
              { width: cardWidth * ARTWORK_RENDER_SCALE },
            ]}
          >
            {renderArtwork(
              cardWidth * ARTWORK_RENDER_SCALE,
              captureArtworkStyles,
              true,
            )}
          </View>
          <View style={styles.footer}>
            <Pressable
              accessibilityRole="button"
              disabled={sharing}
              onPress={handleClose}
              style={({ pressed }) => [
                styles.cancelButton,
                sharing && styles.disabled,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.cancelLabel}>Cancel</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Share hadith image"
              accessibilityState={{ disabled: sharing }}
              disabled={sharing}
              onPress={handleShare}
              style={({ pressed }) => [
                styles.shareButton,
                sharing && styles.disabled,
                pressed && styles.pressed,
              ]}
            >
              {sharing ? (
                <ActivityIndicator size="small" color={colors.onGreen} />
              ) : (
                <AppIcon name="share" size={17} color={colors.onGreen} />
              )}
              <Text style={styles.shareLabel}>
                {sharing ? 'Preparing…' : 'Share image'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

type ArtworkStyles = ReturnType<typeof createArtworkStyles>;

function createStyles(colors: ThemeColors, accent: string) {
  return StyleSheet.create({
    backdrop: {
      flex: 1,
      justifyContent: 'flex-end',
      backgroundColor: 'rgba(0,0,0,0.55)',
    },
    sheet: {
      width: '100%',
      height: '90%',
      maxHeight: '94%',
      paddingHorizontal: 16,
      paddingTop: 12,
      paddingBottom: 20,
      borderTopLeftRadius: 26,
      borderTopRightRadius: 26,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.paper,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingBottom: 10,
    },
    headerCopy: { flex: 1 },
    eyebrow: {
      color: colors.green,
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 1.5,
    },
    title: {
      color: colors.ink,
      fontSize: 20,
      fontWeight: '700',
      marginTop: 3,
    },
    closeButton: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.white,
    },
    previewScroll: { flex: 1 },
    preview: {
      alignItems: 'center',
      paddingTop: 8,
      paddingBottom: 14,
    },
    captureArtwork: {
      position: 'absolute',
      top: 0,
      left: -10000,
    },
    footer: {
      flexDirection: 'row',
      gap: 10,
      paddingTop: 8,
    },
    cancelButton: {
      minWidth: 96,
      minHeight: 48,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.white,
    },
    cancelLabel: { color: colors.green, fontSize: 13, fontWeight: '700' },
    shareButton: {
      flex: 1,
      minHeight: 48,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      borderRadius: 12,
      backgroundColor: colors.greenDark,
    },
    shareLabel: { color: colors.onGreen, fontSize: 13, fontWeight: '700' },
    disabled: { opacity: 0.6 },
    pressed: { opacity: 0.75 },
  });
}

function createArtworkStyles(
  colors: ThemeColors,
  accent: string,
  scale: number,
) {
  const s = (value: number) => value * scale;

  return StyleSheet.create({
    artwork: {
      alignSelf: 'center',
      overflow: 'hidden',
      paddingHorizontal: s(30),
      paddingTop: s(30),
      paddingBottom: s(24),
      borderRadius: s(24),
      borderWidth: s(1),
      borderColor: accent,
      backgroundColor: colors.greenDark,
    },
    ornamentOuter: {
      position: 'absolute',
      top: s(-58),
      right: s(-55),
      width: s(164),
      height: s(164),
      borderWidth: s(1),
      borderColor: accent,
      borderRadius: s(82),
      opacity: 0.35,
    },
    ornamentInner: {
      position: 'absolute',
      top: s(-34),
      right: s(-30),
      width: s(112),
      height: s(112),
      borderWidth: s(1),
      borderColor: accent,
      borderRadius: s(56),
      opacity: 0.3,
    },
    artworkHeader: {
      minHeight: s(42),
      flexDirection: 'row',
      alignItems: 'center',
      gap: s(12),
    },
    brandSeal: {
      width: s(34),
      height: s(34),
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: s(1),
      borderColor: accent,
      borderRadius: s(17),
    },
    brandSealCenter: {
      width: s(8),
      height: s(8),
      borderRadius: s(4),
      backgroundColor: accent,
    },
    wordmark: {
      color: ARTWORK_TEXT,
      fontSize: s(17),
      fontWeight: '800',
      letterSpacing: s(3),
    },
    tagline: {
      marginTop: s(2),
      color: ARTWORK_TEXT,
      opacity: 0.68,
      fontSize: s(8),
      letterSpacing: s(1.1),
    },
    goldRule: {
      height: s(1),
      marginTop: s(18),
      backgroundColor: accent,
      opacity: 0.58,
    },
    captionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: s(8),
      marginTop: s(22),
    },
    kicker: {
      color: accent,
      fontSize: s(10),
      fontWeight: '800',
      letterSpacing: s(1.6),
    },
    hadithNumber: {
      color: ARTWORK_TEXT,
      opacity: 0.78,
      fontSize: s(9),
      letterSpacing: s(1),
    },
    quote: {
      marginTop: s(24),
      paddingLeft: s(16),
      borderLeftWidth: s(2),
      borderColor: accent,
    },
    quoteRtl: {
      paddingLeft: 0,
      paddingRight: s(16),
      borderLeftWidth: 0,
      borderRightWidth: s(2),
    },
    hadithText: {
      color: ARTWORK_TEXT,
      fontSize: s(16),
      lineHeight: s(27),
    },
    divider: {
      height: s(1),
      marginTop: s(26),
      marginBottom: s(19),
      backgroundColor: ARTWORK_TEXT,
      opacity: 0.2,
    },
    collectionLabel: {
      color: accent,
      fontSize: s(9),
      fontWeight: '800',
      letterSpacing: s(1.7),
    },
    bookName: {
      marginTop: s(8),
      color: ARTWORK_TEXT,
      fontSize: s(17),
      fontWeight: '700',
      lineHeight: s(23),
    },
    editionInfo: {
      marginTop: s(6),
      color: ARTWORK_TEXT,
      opacity: 0.74,
      fontSize: s(12),
      lineHeight: s(18),
    },
    metadata: {
      marginTop: s(7),
      color: ARTWORK_TEXT,
      opacity: 0.74,
      fontSize: s(11),
    },
    artworkFooter: {
      alignItems: 'center',
      marginTop: s(24),
    },
    footerRule: {
      width: '100%',
      height: s(1),
      marginBottom: s(14),
      backgroundColor: ARTWORK_TEXT,
      opacity: 0.15,
    },
    source: {
      color: accent,
      fontSize: s(9),
      fontWeight: '800',
      letterSpacing: s(1.8),
    },
  });
}

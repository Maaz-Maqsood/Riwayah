import { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { AppText as Text } from './AppText';
import { AppIcon } from './AppIcon';
import { ContactPanel } from './ContactPanel';
import { useTheme, type ThemeColors } from '../theme';
import { getHadithFontFamily } from '../utils/getHadithFontFamily';

const aboutSections = [
  {
    title: 'Why I created this app',
    paragraphs: [
      'The purpose behind Riwayah is simple: to make accessing Islamic knowledge more convenient and provide a pleasant reading experience.',
      'I wanted to create an application that I would genuinely enjoy using myself. Throughout its development, I have tried to focus on simplicity, usability, accessibility, and a clean interface.',
      'My hope is that this application can also be useful to other Muslims who wish to read and explore Hadith in their daily lives.',
    ],
  },
  {
    title: 'My vision',
    paragraphs: [
      'I believe that meaningful projects do not always have to begin with big teams, large budgets, or professional experience. Sometimes, they begin with a simple idea and the determination to bring it to life.',
      'Riwayah is my small attempt to combine my interest in technology with my desire to contribute something beneficial to the Muslim community.',
      'I hope to continue improving this application, introducing useful features, fixing issues, and making the overall experience better with time.',
    ],
  },
  {
    title: 'A note to users',
    paragraphs: [
      'This application is still a work in progress. I am continuously learning and working to improve its functionality, design, and reliability.',
      'If you encounter any bugs, errors, or have suggestions for improvements, your feedback is always appreciated. Every suggestion helps me learn and make the application better.',
      'Please remember that I am an individual developer, and this project is something I work on with personal dedication.',
    ],
  },
  {
    title: 'A final word',
    paragraphs: [
      'I do not consider this application a major achievement. Instead, I see it as a beginning — a small step in my journey of learning, building, and hopefully doing something beneficial.',
      'If even one person finds this application useful and benefits from reading Hadith through it, I will consider that a meaningful outcome.',
      'May Allah accept this humble effort, forgive my shortcomings, put barakah in this work, and make it a source of benefit for others.',
    ],
  },
];

export function AboutPanel() {
  const { colors, fontSelection } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const arabicFont = getHadithFontFamily('Arabic', fontSelection);

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.hero}>
        <View style={styles.iconWrap}>
          <AppIcon name="book-open" size={22} color={colors.green} />
        </View>
        <Text style={styles.heroTitle}>
          A personal project built with faith, passion, and purpose
        </Text>
        <Text style={styles.greeting}>
          Assalamu Alaikum wa Rahmatullahi wa Barakatuh!
        </Text>
        <Text style={styles.paragraph}>
          My name is Muadh Maqsood, and I am an 18-year-old student who has
          completed intermediate education. I am still learning, exploring
          technology, and trying to improve my skills.
        </Text>
        <Text style={styles.paragraph}>
          Riwayah started as a personal project. Initially, I built this
          application simply for myself because I wanted a convenient way to
          read, explore, and stay connected with the teachings of Islam. What
          began as a small personal idea gradually turned into something I
          wanted to share with others.
        </Text>
        <Text style={styles.paragraph}>
          I am not a professional software developer or someone with years of
          experience in the technology industry. I am simply a student with an
          interest in technology, a willingness to learn, and a desire to
          create something meaningful.
        </Text>
      </View>

      {aboutSections.map((section) => (
        <View key={section.title} style={styles.section}>
          <Text style={styles.sectionTitle}>{section.title}</Text>
          {section.paragraphs.map((paragraph) => (
            <Text key={paragraph} style={styles.paragraph}>
              {paragraph}
            </Text>
          ))}
        </View>
      ))}

      <View style={styles.closing}>
        <Text style={styles.paragraph}>JazakAllahu Khairan for using Riwayah!</Text>
        <Text style={styles.signoff}>With sincere regards,</Text>
        <Text style={styles.developer}>The Developer of Riwayah</Text>
        <Text style={styles.tagline}>
          Built with passion. Improved with patience. Created with a purpose.
        </Text>
        <Text
          style={[
            styles.arabic,
            arabicFont ? { fontFamily: arabicFont } : undefined,
          ]}
        >
          والله ولي التوفيق
        </Text>
        <Text style={styles.translation}>And Allah is the source of all success.</Text>
      </View>

      <View style={styles.contactSection}>
        <Text style={styles.sectionTitle}>Get in touch</Text>
        <ContactPanel />
      </View>
    </ScrollView>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    scroll: { flex: 1 },
    container: { paddingHorizontal: 21, paddingTop: 16, paddingBottom: 24 },
    hero: {
      padding: 16,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.white,
    },
    iconWrap: {
      width: 42,
      height: 42,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 14,
      backgroundColor: colors.paleGreen,
    },
    heroTitle: {
      marginTop: 13,
      color: colors.ink,
      fontSize: 17,
      lineHeight: 23,
      fontWeight: '700',
    },
    greeting: {
      marginTop: 13,
      color: colors.green,
      fontSize: 12,
      lineHeight: 19,
      fontWeight: '700',
    },
    section: {
      paddingTop: 20,
      paddingBottom: 17,
      borderBottomWidth: 1,
      borderBottomColor: colors.line,
    },
    sectionTitle: {
      color: colors.ink,
      fontSize: 14,
      fontWeight: '700',
      textTransform: 'capitalize',
    },
    paragraph: {
      marginTop: 9,
      color: colors.muted,
      fontSize: 11,
      lineHeight: 18,
    },
    closing: {
      alignItems: 'center',
      paddingTop: 20,
      paddingBottom: 19,
      borderBottomWidth: 1,
      borderBottomColor: colors.line,
    },
    signoff: {
      marginTop: 15,
      color: colors.muted,
      fontSize: 11,
    },
    developer: {
      marginTop: 4,
      color: colors.ink,
      fontSize: 12,
      fontWeight: '700',
    },
    tagline: {
      marginTop: 13,
      color: colors.green,
      fontSize: 10,
      lineHeight: 16,
      textAlign: 'center',
      fontStyle: 'italic',
    },
    arabic: {
      marginTop: 15,
      color: colors.ink,
      fontSize: 22,
      lineHeight: 36,
      textAlign: 'center',
    },
    translation: {
      marginTop: 3,
      color: colors.muted,
      fontSize: 10,
      textAlign: 'center',
      fontStyle: 'italic',
    },
    contactSection: { paddingTop: 20 },
  });
}

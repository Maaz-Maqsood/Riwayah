import { useFonts } from 'expo-font';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { AppShell } from './AppShell';
import { ThemeProvider } from './theme';

export function AppRoot() {
  const [fontsLoaded, fontError] = useFonts({
    Amiri: require('../assets/fonts/Amiri-Regular.ttf'),
    'Beaconhouse Nastaliq': require('../assets/fonts/BeaconhouseNastaliq-Regular.ttf'),
    Gulzar: require('../assets/fonts/Gulzar-Regular.ttf'),
    'Noto Nastaliq Urdu': require('../assets/fonts/NotoNastaliqUrdu.ttf'),
    'Noto Naskh Arabic': require('../assets/fonts/NotoNaskhArabic.ttf'),
    'Scheherazade New': require('../assets/fonts/ScheherazadeNew-Regular.ttf'),
    Lato: require('../assets/fonts/Lato-Regular.ttf'),
    Merriweather: require('../assets/fonts/Merriweather.ttf'),
    'Noto Sans Devanagari': require('../assets/fonts/NotoSansDevanagari.ttf'),
    Mukta: require('../assets/fonts/Mukta-Regular.ttf'),
  });

  if (fontError) throw fontError;
  if (!fontsLoaded) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color="#8BD4A9" />
      </View>
    );
  }

  return (
    <ThemeProvider>
      <AppShell />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0A1410',
  },
});

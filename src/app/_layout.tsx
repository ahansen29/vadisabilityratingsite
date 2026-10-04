import { useFonts } from 'expo-font';
import { Slot } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Shell } from '@/components/Shell';
import { meta } from '@/lib/site';
import { ProfileProvider } from '@/lib/profile';
import { ThemeProvider, useTheme } from '@/lib/themeContext';

const NATIVE_FONTS = {
  'Archivo-Regular': require('../../assets/fonts/Archivo-Regular.ttf'),
  'Archivo-Medium': require('../../assets/fonts/Archivo-Medium.ttf'),
  'Archivo-SemiBold': require('../../assets/fonts/Archivo-SemiBold.ttf'),
  'ArchivoExpanded-SemiBold': require('../../assets/fonts/ArchivoExpanded-SemiBold.ttf'),
  'ArchivoExpanded-Bold': require('../../assets/fonts/ArchivoExpanded-Bold.ttf'),
};

export default function RootLayout() {
  return (
    <ThemeProvider>
      <Root />
    </ThemeProvider>
  );
}

function Root() {
  const { C } = useTheme();
  // Web declares these fonts in +html.tsx (woff2, preloaded); native loads the matching TTFs here.
  const [loaded, error] = useFonts(Platform.OS === 'web' ? {} : NATIVE_FONTS);
  // Native shows a blank screen until fonts are ready. Web never waits: the pre-rendered page shows at once
  // with fallback fonts, which swap in when loaded.
  if (!loaded && !error && Platform.OS !== 'web') return <View style={{ flex: 1, backgroundColor: C.navy }} />;

  return (
    <SafeAreaProvider>
      <StatusBar style={C.scheme === 'dark' ? 'light' : 'dark'} />
      <ProfileProvider>
        <Shell year={meta.year} lastUpdatedLabel={meta.lastUpdatedLabel}>
          <Slot />
        </Shell>
      </ProfileProvider>
    </SafeAreaProvider>
  );
}

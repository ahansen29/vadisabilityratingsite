import { Barlow_400Regular, Barlow_500Medium, Barlow_600SemiBold, Barlow_700Bold } from '@expo-google-fonts/barlow';
import { BarlowCondensed_600SemiBold, BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed';
import { useFonts } from 'expo-font';
import { Slot } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Shell } from '@/components/Shell';
import { meta } from '@/lib/site';
import { ProfileProvider } from '@/lib/profile';
import { ThemeProvider, useTheme } from '@/lib/themeContext';

export default function RootLayout() {
  return (
    <ThemeProvider>
      <Root />
    </ThemeProvider>
  );
}

function Root() {
  const { C } = useTheme();
  const [loaded, error] = useFonts({
    Barlow_400Regular, Barlow_500Medium, Barlow_600SemiBold, Barlow_700Bold,
    BarlowCondensed_600SemiBold, BarlowCondensed_700Bold,
  });
  // Native shows a navy screen until fonts are ready. Web never waits: the pre-rendered page shows at once
  // with fallback fonts, which swap in when loaded.
  if (!loaded && !error && Platform.OS !== 'web') return <View style={{ flex: 1, backgroundColor: C.navy }} />;

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <ProfileProvider>
        <Shell year={meta.year} lastUpdatedLabel={meta.lastUpdatedLabel}>
          <Slot />
        </Shell>
      </ProfileProvider>
    </SafeAreaProvider>
  );
}

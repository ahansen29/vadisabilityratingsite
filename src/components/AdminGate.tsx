// Asks for the admin PIN before showing test-only pages. Web remembers the unlock for the browser
// session (sessionStorage); native keeps it while the app is open.
import { useState, useSyncExternalStore, type ReactNode } from 'react';
import { Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { Btn, Hero, PageHead, Wrap } from '@/components/ui';
import { ADMIN_PIN } from '@/lib/flags';
import { F, type Palette } from '@/lib/theme';
import { useStyles, useTheme } from '@/lib/themeContext';

const KEY = 'vdr-admin';
const isWeb = Platform.OS === 'web' && typeof window !== 'undefined';

// Kept outside React, like the theme choice, so the pre-built HTML (always locked) and the first client render match.
let unlocked: boolean | undefined; // undefined = not read yet
const listeners = new Set<() => void>();
function readUnlocked() {
  if (unlocked !== undefined) return unlocked;
  unlocked = false;
  if (isWeb) try { unlocked = window.sessionStorage.getItem(KEY) === '1'; } catch { /* storage blocked */ }
  return unlocked;
}
function unlock() {
  unlocked = true;
  if (isWeb) try { window.sessionStorage.setItem(KEY, '1'); } catch { /* storage blocked */ }
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => { listeners.add(l); return () => listeners.delete(l); };

export function AdminGate({ children }: { children: ReactNode }) {
  const { C } = useTheme();
  const st = useStyles(makeStyles);
  const open = useSyncExternalStore(subscribe, readUnlocked, () => false);
  const [pin, setPin] = useState('');
  const [wrong, setWrong] = useState(false);

  const submit = () => {
    if (pin !== ADMIN_PIN) { setWrong(true); setPin(''); return; }
    unlock();
  };

  if (open) return <>{children}</>;
  return (
    <View>
      <PageHead title="Admin only" noindex />
      <Hero eyebrow="Test site" title="Admin only" lead="These pages are still in testing. Enter the admin PIN to continue." />
      <Wrap style={{ paddingVertical: 32 }}>
        <View style={st.form}>
          <Text style={st.label}>Admin PIN</Text>
          <TextInput
            value={pin}
            onChangeText={(t) => { setPin(t.replace(/\D/g, '')); setWrong(false); }}
            onSubmitEditing={submit}
            secureTextEntry
            keyboardType="number-pad"
            inputMode="numeric"
            maxLength={8}
            autoFocus
            placeholderTextColor={C.muted2}
            style={st.input}
            aria-label="Admin PIN"
          />
          {wrong ? <Text style={st.error} role="alert">Wrong PIN. Try again.</Text> : null}
          <Btn label="Unlock" onPress={submit} style={{ marginTop: 16, alignSelf: 'flex-start' }} />
        </View>
      </Wrap>
    </View>
  );
}

const makeStyles = (C: Palette) => StyleSheet.create({
  form: { maxWidth: 320 },
  label: { fontFamily: F.bodySemi, fontSize: 15, color: C.muted, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: C.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, backgroundColor: C.surface, fontFamily: F.monoSemi, fontSize: 20, letterSpacing: 6, color: C.text },
  error: { fontFamily: F.bodySemi, fontSize: 14, color: C.red, marginTop: 8 },
});

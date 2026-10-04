// Light / dark mode. Follows the device setting until the visitor picks one with the header toggle.
// Web remembers the choice in localStorage; native keeps it while the app is open.
import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore, type ReactNode } from 'react';
import { Platform } from 'react-native';
import { useSystemScheme } from './device';
import { DARK, LIGHT, type Palette } from './theme';

type Scheme = 'light' | 'dark';
const KEY = 'vdr-theme';
const isWeb = Platform.OS === 'web' && typeof window !== 'undefined';

// The visitor's own choice, kept outside React so the pre-built HTML (no choice) and the first
// client render match; the saved choice applies right after.
let choice: Scheme | null | undefined; // undefined = not read yet
const listeners = new Set<() => void>();
function readChoice(): Scheme | null {
  if (choice !== undefined) return choice;
  choice = null;
  if (isWeb) {
    try {
      const v = window.localStorage.getItem(KEY);
      if (v === 'light' || v === 'dark') choice = v;
    } catch { /* storage blocked */ }
  }
  return choice;
}
function setChoice(next: Scheme) {
  choice = next;
  if (isWeb) try { window.localStorage.setItem(KEY, next); } catch { /* storage blocked */ }
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => { listeners.add(l); return () => listeners.delete(l); };

type Ctx = { C: Palette; scheme: Scheme; toggle: () => void };
const ThemeContext = createContext<Ctx>({ C: LIGHT, scheme: 'light', toggle: () => {} });

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useSystemScheme();
  const chosen = useSyncExternalStore(subscribe, readChoice, () => null);
  const scheme = chosen ?? system;
  const C = scheme === 'dark' ? DARK : LIGHT;

  const toggle = useCallback(() => {
    const next: Scheme = scheme === 'dark' ? 'light' : 'dark';
    setChoice(next);
  }, [scheme]);

  // Browser chrome: native form controls, scrollbars and overscroll area follow the theme.
  useEffect(() => {
    if (!isWeb) return;
    document.documentElement.style.colorScheme = scheme;
    document.documentElement.dataset.theme = scheme;
    document.body.style.backgroundColor = C.bg;
  }, [scheme, C]);

  const value = useMemo(() => ({ C, scheme, toggle }), [C, scheme, toggle]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);

// Build a style sheet for the current palette, once per palette.
const cache = new WeakMap<object, Map<Palette, unknown>>();
export function useStyles<T>(factory: (C: Palette) => T): T {
  const { C } = useTheme();
  let byPalette = cache.get(factory);
  if (!byPalette) cache.set(factory, (byPalette = new Map()));
  if (!byPalette.has(C)) byPalette.set(C, factory(C));
  return byPalette.get(C) as T;
}

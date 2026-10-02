// Device facts that differ between the pre-built HTML (server) and the visitor's screen.
// Each hook returns a fixed value while the page is being built and hydrated, then the real one,
// so the first client render always matches the HTML (useSyncExternalStore's server snapshot).
import { useSyncExternalStore } from 'react';
import { Appearance, Dimensions } from 'react-native';

const subscribeWidth = (cb: () => void) => {
  const sub = Dimensions.addEventListener('change', cb);
  return () => sub.remove();
};

// Window width, or null while the page is pre-rendered / hydrating (layout unknown yet).
export function useViewportWidth(): number | null {
  return useSyncExternalStore(subscribeWidth, () => Dimensions.get('window').width, () => null);
}

const subscribeScheme = (cb: () => void) => {
  const sub = Appearance.addChangeListener(cb);
  return () => sub.remove();
};

// The device's light/dark setting ('light' while pre-rendering).
export function useSystemScheme(): 'light' | 'dark' {
  return useSyncExternalStore(subscribeScheme, () => (Appearance.getColorScheme() === 'dark' ? 'dark' : 'light'), () => 'light');
}

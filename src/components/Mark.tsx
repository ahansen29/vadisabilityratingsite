import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { SHOW_EXTRAS } from '@/lib/flags';
import { MARK_PREVIEWS } from './markPreviews';

// The brand mark (concept A2): a V cut from the flag. One arm is the blue star field, the other is the
// red and white stripes. V for veteran, and for VA. It sits on the page with no tile behind it.
export const MARK_PATHS: [string, string][] = [
  ['M2.5 4.5H13.7L20 16.5V35.5Z', '#2C5299'],
  ['M35.26 4.5H33.02L20 27.56V31.53ZM30.78 4.5H28.54L20 19.63V23.6Z', '#FBFCFD'],
  ['M37.5 4.5H35.26L20 31.53V35.5ZM33.02 4.5H30.78L20 23.6V27.56ZM28.54 4.5H26.3L20 16.5V19.63Z', '#B22234'],
  ['M10.9 6.5L11.64 8.78H14.04L12.1 10.19L12.84 12.47L10.9 11.06L8.96 12.47L9.7 10.19L7.76 8.78H10.16ZM15.4 18.2L16.07 20.27H18.25L16.49 21.55L17.16 23.63L15.4 22.35L13.64 23.63L14.31 21.55L12.55 20.27H14.73Z', '#FBFCFD'],
];

// Test site only: the Logo page can swap the header and footer mark for a preview. Web remembers it in localStorage.
const KEY = 'markPreview';
const isWeb = Platform.OS === 'web' && typeof window !== 'undefined';
let preview: string | null = null;
if (SHOW_EXTRAS && isWeb) try { preview = window.localStorage.getItem(KEY); } catch { /* storage blocked */ }
const listeners = new Set<() => void>();
export function setMarkPreview(next: string | null) {
  preview = next;
  if (isWeb) try { if (next) window.localStorage.setItem(KEY, next); else window.localStorage.removeItem(KEY); } catch { /* storage blocked */ }
  listeners.forEach((l) => l());
}
export function useMarkPreview() {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => preview, () => null);
}

export function Mark({ size = 32 }: { size?: number }) {
  const key = useMarkPreview();
  const paths = (SHOW_EXTRAS && key && MARK_PREVIEWS[key]?.paths) || MARK_PATHS;
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      {paths.map(([d, fill], i) => <Path key={i} d={d} fill={fill} />)}
    </Svg>
  );
}

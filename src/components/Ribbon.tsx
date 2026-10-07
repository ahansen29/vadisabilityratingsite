import { View } from 'react-native';
import { BRAND } from '@/lib/theme';

// The brand kit's signature detail: a service-ribbon bar. Flag Blue ends, then red, brass and olive on white.
// Top edge of the results panel and the cards that matter; one per screen.
const BANDS: [string, number][] = [[BRAND.blue, 3], ['#FFFFFF', 1], [BRAND.red, 2], ['#FFFFFF', 1], [BRAND.brass, 2], ['#FFFFFF', 1], [BRAND.olive, 2], ['#FFFFFF', 1], [BRAND.blue, 3]];

export function Ribbon({ height = 10, radius = 3 }: { height?: number; radius?: number }) {
  return (
    <View style={{ flexDirection: 'row', height, borderRadius: radius, overflow: 'hidden' }} aria-hidden>
      {BANDS.map(([c, f], i) => <View key={i} style={{ flex: f, backgroundColor: c }} />)}
    </View>
  );
}

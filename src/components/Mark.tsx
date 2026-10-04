import Svg, { Path, Rect } from 'react-native-svg';

// The brand mark: two rank chevrons, pointing up, on an ink tile. Service without the flag, and the
// direction a rating goes when you know your numbers. Amber chevron on top, the same one as the accent.
export const MARK_TILE = 'M0 10a10 10 0 0 1 10-10h20a10 10 0 0 1 10 10v20a10 10 0 0 1-10 10H10A10 10 0 0 1 0 30Z';
export const CHEVRON_TOP = 'M9 19 20 10.5 31 19v5.2L20 15.7 9 24.2Z';
export const CHEVRON_LOW = 'M9 27.3 20 18.8l11 8.5v5.2L20 24 9 32.5Z';

export function Mark({ size = 32, tile = '#0E1A2B', edge }: { size?: number; tile?: string; edge?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <Rect x={0.5} y={0.5} width={39} height={39} rx={9.5} fill={tile} stroke={edge ?? tile} strokeWidth={1} />
      <Path d={CHEVRON_TOP} fill="#F0B43C" />
      <Path d={CHEVRON_LOW} fill="#FBFCFD" />
    </Svg>
  );
}

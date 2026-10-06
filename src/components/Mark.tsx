import Svg, { Path, Rect } from 'react-native-svg';

// The brand mark: a folded flag cut into a V, on an ink tile. The two blues are the two sides of the
// fold, and the stars are the flag's field. V for veteran, and for VA.
export const MARK_TILE = 'M0 10a10 10 0 0 1 10-10h20a10 10 0 0 1 10 10v20a10 10 0 0 1-10 10H10A10 10 0 0 1 0 30Z';
export const FOLD_LEFT = 'M7.5 10H15.5L20 18.5V32Z';
export const FOLD_RIGHT = 'M32.5 10H24.5L20 18.5V32Z';
export const STARS = 'M13.20 11.20 L13.74 12.86 L15.48 12.86 L14.07 13.88 L14.61 15.54 L13.20 14.52 L11.79 15.54 L12.33 13.88 L10.92 12.86 L12.66 12.86ZM26.80 11.20 L27.34 12.86 L29.08 12.86 L27.67 13.88 L28.21 15.54 L26.80 14.52 L25.39 15.54 L25.93 13.88 L24.52 12.86 L26.26 12.86ZM20.00 22.20 L20.54 23.86 L22.28 23.86 L20.87 24.88 L21.41 26.54 L20.00 25.52 L18.59 26.54 L19.13 24.88 L17.72 23.86 L19.46 23.86Z';

export function Mark({ size = 32, tile = '#0E1A2B', edge }: { size?: number; tile?: string; edge?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <Rect x={0.5} y={0.5} width={39} height={39} rx={9.5} fill={tile} stroke={edge ?? tile} strokeWidth={1} />
      <Path d={FOLD_LEFT} fill="#2C5299" />
      <Path d={FOLD_RIGHT} fill="#3D6CC2" />
      <Path d={STARS} fill="#FBFCFD" />
    </Svg>
  );
}

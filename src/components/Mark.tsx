import Svg, { Path } from 'react-native-svg';

// The brand mark: the Flag V. A V cut from a folded flag; the two blues are the two sides of the fold,
// and the three stars are the flag's field. V for veteran, and for VA. It sits on the page with no tile behind it.
export const FOLD_LEFT = 'M2.5 4.5H13.7L20 16.5V35.5Z';
export const FOLD_RIGHT = 'M37.5 4.5H26.3L20 16.5V35.5Z';
const STAR_LEFT = 'M10.9 6.5L11.64 8.78H14.04L12.1 10.19L12.84 12.47L10.9 11.06L8.96 12.47L9.7 10.19L7.76 8.78H10.16Z';
const STAR_RIGHT = 'M29.1 6.5L29.84 8.78H32.24L30.3 10.19L31.04 12.47L29.1 11.06L27.16 12.47L27.9 10.19L25.96 8.78H28.36Z';
// The centre star straddles the fold, so each side carries its own half (used for the cut-outs below).
const STAR_MID_L = 'M20 22.1L19.26 24.38H16.86L18.8 25.79L18.06 28.07L20 26.66Z';
const STAR_MID_R = 'M20 22.1L20.74 24.38H23.14L21.2 25.79L21.94 28.07L20 26.66Z';
export const STARS = `${STAR_LEFT}${STAR_RIGHT}M20 22.1L20.74 24.38H23.14L21.2 25.79L21.94 28.07L20 26.66L18.06 28.07L18.8 25.79L16.86 24.38H19.26Z`;

export const MARK_PATHS: [string, string][] = [
  [FOLD_LEFT, '#2C5299'],
  [FOLD_RIGHT, '#3D6CC2'],
  [STARS, '#FFFFFF'],
];

// Single-colour drawing, stars cut out, for one-colour uses and the navy panel.
export const MARK_SOLID = [FOLD_LEFT + STAR_LEFT + STAR_MID_L, FOLD_RIGHT + STAR_RIGHT + STAR_MID_R];

export function Mark({ size = 32 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      {MARK_PATHS.map(([d, fill], i) => <Path key={i} d={d} fill={fill} />)}
    </Svg>
  );
}

// The mark in one colour, e.g. white on the navy result panel. `fold` dims the right side so the fold
// still reads (0.7 for the reversed mark); leave it at 1 for true one-ink print.
export function MarkSolid({ size = 32, color, fold = 1 }: { size?: number; color: string; fold?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <Path d={MARK_SOLID[0]} fill={color} fillRule="evenodd" />
      <Path d={MARK_SOLID[1]} fill={color} fillOpacity={fold} fillRule="evenodd" />
    </Svg>
  );
}

import Svg, { G, Path, Rect } from 'react-native-svg';

// The brand mark: the Stars & Stripes Chevrons (concept C1). Two rank chevrons cut from the flag: the star field
// on top, the stripes below. Earned rank, in flag form. Drawn on a 256 grid with 30° arms.
// The primary logo is the reversed version: white chevrons on a Service Navy badge (Mark). The flag-colour drawing
// (MarkColor) is secondary. Source and renders: brand/chevrons/ at the workspace root.
export const FIELD = 'M24 98.02L128 37.98L232 98.02V144.02L128 83.98L24 144.02Z';
export const STARS = 'M70 79.96L73.26 89.98L83.79 89.98L75.27 96.18L78.52 106.19L70 100L61.48 106.19L64.73 96.18L56.21 89.98L66.74 89.98ZM128 46.48L131.26 56.5L141.79 56.5L133.27 62.69L136.52 72.71L128 66.52L119.48 72.71L122.73 62.69L114.21 56.5L124.74 56.5ZM186 79.96L189.26 89.98L199.79 89.98L191.27 96.18L194.52 106.19L186 100L177.48 106.19L180.73 96.18L172.21 89.98L182.74 89.98Z';
export const STRIPES = 'M24 168.02L128 107.98L232 168.02V186.02L128 125.98L24 186.02ZM24 196.02L128 135.98L232 196.02V214.02L128 153.98L24 214.02Z';

export const MARK_PATHS: [string, string][] = [
  [FIELD, '#2C5299'],
  [STARS, '#FFFFFF'],
  [STRIPES, '#B22234'],
];

export const NAVY = '#14284B';
// The chevrons fill 64% of the badge, centred on their own bounds (x 24-232, y 38-214).
const BADGE_FIT = 'translate(46.08 47.36) scale(0.64)';

// Primary logo: white chevrons, stars cut out, on a rounded Service Navy badge.
export function Mark({ size = 32 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 256 256" aria-hidden>
      <Rect width={256} height={256} rx={56} fill={NAVY} />
      <G transform={BADGE_FIT}>
        <Path d={FIELD + STARS} fill="#FFFFFF" fillRule="evenodd" />
        <Path d={STRIPES} fill="#FFFFFF" />
      </G>
    </Svg>
  );
}

// Secondary: the flag-colour drawing, no badge.
export function MarkColor({ size = 32 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 256 256" aria-hidden>
      {MARK_PATHS.map(([d, fill], i) => <Path key={i} d={d} fill={fill} />)}
    </Svg>
  );
}

// The mark in one colour, stars cut out, white stripes left as gaps: white on the results panel, one ink in print.
export function MarkSolid({ size = 32, color }: { size?: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 256 256" aria-hidden>
      <Path d={FIELD + STARS} fill={color} fillRule="evenodd" />
      <Path d={STRIPES} fill={color} />
    </Svg>
  );
}

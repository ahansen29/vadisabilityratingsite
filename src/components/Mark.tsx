import Svg, { Path } from 'react-native-svg';

// The brand mark: the Flag Check. The short arm is the blue star field, the long arm is red and white
// stripes: claim checked, done right. It sits on the page with no tile behind it.
export const MARK_PATHS: [string, string][] = [
  ["M1.30 21.80 L15.03 37.49 L14.97 24.51 L7.70 16.20Z", "#2C5299"],
  ["M9.15 21.40 L9.87 23.61 L12.19 23.61 L10.31 24.98 L11.03 27.19 L9.15 25.82 L7.27 27.19 L7.99 24.98 L6.11 23.61 L8.43 23.61Z", "#FFFFFF"],
  ["M34.57 4.34 L33.28 3.23 L33.28 3.23 L33.28 3.23 L14.97 24.51 L14.98 27.11ZM37.14 6.55 L35.86 5.45 L14.99 29.70 L15.01 32.30ZM15.03 37.49 L39.72 8.77 L39.72 8.77 L38.43 7.66 L15.02 34.89 L15.03 37.49Z", "#B22234"],
  ["M35.86 5.45 L34.57 4.34 L14.98 27.11 L14.99 29.70ZM38.43 7.66 L37.14 6.55 L15.01 32.30 L15.02 34.89Z", "#FFFFFF"],
];

// Single-colour drawing (star cut out, white stripes become gaps), for the navy panel and one-colour uses.
export const MARK_SOLID = ["M1.30 21.80 L15.03 37.49 L14.97 24.51 L7.70 16.20ZM9.15 21.40 L9.87 23.61 L12.19 23.61 L10.31 24.98 L11.03 27.19 L9.15 25.82 L7.27 27.19 L7.99 24.98 L6.11 23.61 L8.43 23.61Z", "M34.57 4.34 L33.28 3.23 L33.28 3.23 L33.28 3.23 L14.97 24.51 L14.98 27.11ZM37.14 6.55 L35.86 5.45 L14.99 29.70 L15.01 32.30ZM15.03 37.49 L39.72 8.77 L39.72 8.77 L38.43 7.66 L15.02 34.89 L15.03 37.49Z"];

export function Mark({ size = 32 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      {MARK_PATHS.map(([d, fill], i) => <Path key={i} d={d} fill={fill} />)}
    </Svg>
  );
}

// The mark in one colour, e.g. white on the navy result panel.
export function MarkSolid({ size = 32, color }: { size?: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <Path d={MARK_SOLID[0]} fill={color} fillRule="evenodd" />
      <Path d={MARK_SOLID[1]} fill={color} />
    </Svg>
  );
}

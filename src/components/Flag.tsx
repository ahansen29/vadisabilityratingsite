import Svg, { Defs, G, Mask, Path, Rect } from 'react-native-svg';

// All-white U.S. flag. Official proportions (1.9 : 1, 13 stripes, 50 stars).
// The 7 "red" stripes and the canton are white; the other stripes and the stars are cut out,
// so whatever is behind the flag shows through.
export const FLAG_W = 190;
export const FLAG_H = 100;
const STRIPE = FLAG_H / 13;
const CANTON_W = 76;
const CANTON_H = STRIPE * 7;

function starPath(cx: number, cy: number, r: number) {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.382;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(2)},${(cy + rad * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join('L')}Z`;
}

// 9 rows alternating 6 and 5 stars.
export const FLAG_STARS = (() => {
  const dx = CANTON_W / 12;
  const dy = CANTON_H / 10;
  let d = '';
  for (let row = 1; row <= 9; row++) {
    const odd = row % 2 === 1;
    for (let k = 0; k < (odd ? 6 : 5); k++) d += starPath((odd ? 1 + 2 * k : 2 + 2 * k) * dx, row * dy, 3.08);
  }
  return d;
})();

// 7 stripes + canton as one path.
export const FLAG_SOLID =
  Array.from({ length: 7 }, (_, i) => `M0 ${(i * 2 * STRIPE).toFixed(3)}h${FLAG_W}v${STRIPE.toFixed(3)}H0Z`).join('') +
  `M0 0h${CANTON_W}v${CANTON_H.toFixed(3)}H0Z`;

export function Flag({ width = 40, color = '#FFFFFF' }: { width?: number; color?: string }) {
  return (
    <Svg width={width} height={(width * FLAG_H) / FLAG_W} viewBox={`0 0 ${FLAG_W} ${FLAG_H}`} role="img" aria-label="American flag">
      <Defs>
        <Mask id="flag-stars" x="0" y="0" width={FLAG_W} height={FLAG_H} maskUnits="userSpaceOnUse">
          <Rect width={FLAG_W} height={FLAG_H} fill="#FFFFFF" />
          <Path d={FLAG_STARS} fill="#000000" />
        </Mask>
      </Defs>
      <G mask="url(#flag-stars)">
        <Path d={FLAG_SOLID} fill={color} />
      </G>
    </Svg>
  );
}

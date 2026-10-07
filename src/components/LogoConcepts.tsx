// The logo concepts for the test-site Logo page: six brandmark ideas, then the two V favorites. They sit on the page with no tile behind them.
// The official mark is concept A, the Flag V (Mark.tsx), shown with no tile.
import Svg, { Path } from 'react-native-svg';

// A fill of BG is a cut-out, painted in the page background (the dog tag's side notch).
export const BG = 'BG';
// vb is the drawing's square grid size; most concepts are drawn on 40.
export type Concept = { key: string; name: string; idea: string; note: string; vb?: number; paths: [string, string][] };

export const CONCEPTS: Concept[] = [
  {
    key: '1',
    name: 'Salute',
    idea: 'A star for a head, with a flat, striped hand raised to the brow in a salute.',
    note: 'The most human of the set. The abstract hand needs a beat to read, especially below 32px.',
    paths: [['M3.00 25.00a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z', '#2C5299'], ['M13.00 19.20 L14.44 23.62 L19.09 23.62 L15.33 26.36 L16.76 30.78 L13.00 28.04 L9.24 30.78 L10.67 26.36 L6.91 23.62 L11.56 23.62Z', '#FBFCFD'], ['M29.50 9.00 L35.50 6.50 L39.50 33.00 L33.30 34.50Z', '#2C5299'], ['M14.50 13.20 L31.00 5.50 L31.00 5.50 L32.17 7.67 L15.99 15.21 L14.50 13.20ZM33.33 9.83 L34.50 12.00 L34.50 12.00 L34.50 12.00 L18.50 18.60 L17.48 17.23Z', '#B22234'], ['M32.17 7.67 L33.33 9.83 L17.48 17.23 L15.99 15.21Z', '#FBFCFD']],
  },
  {
    key: '2',
    name: 'Star Percent',
    idea: 'A percent sign made of two stars and a striped slash: a rating, in flag form.',
    note: 'Says "ratings" at a glance and is easy to remember. Strong at every size.',
    paths: [['M30.67 2.11 L29.12 0.85 L3.12 32.85 L3.12 32.85 L3.12 32.85 L4.67 34.11ZM33.78 4.63 L32.22 3.37 L6.22 35.37 L7.78 36.63ZM10.88 39.15 L36.88 7.15 L36.88 7.15 L36.88 7.15 L35.33 5.89 L9.33 37.89Z', '#B22234'], ['M32.22 3.37 L30.67 2.11 L4.67 34.11 L6.22 35.37ZM35.33 5.89 L33.78 4.63 L7.78 36.63 L9.33 37.89Z', '#FBFCFD'], ['M10.00 2.50 L11.80 8.03 L17.61 8.03 L12.91 11.44 L14.70 16.97 L10.00 13.56 L5.30 16.97 L7.09 11.44 L2.39 8.03 L8.20 8.03Z', '#2C5299'], ['M30.00 21.50 L31.80 27.03 L37.61 27.03 L32.91 30.44 L34.70 35.97 L30.00 32.56 L25.30 35.97 L27.09 30.44 L22.39 27.03 L28.20 27.03Z', '#3D6CC2']],
  },
  {
    key: '3',
    name: 'Dog Tag',
    idea: 'A blue dog tag with its chain hole and side notch, a star, and two embossed lines.',
    note: 'Instantly says "veteran" and holds up at 16px. Dog tags are common in military branding.',
    paths: [['M15 4H25a6 6 0 0 1 6 6V30a6 6 0 0 1-6 6H15a6 6 0 0 1-6-6V10a6 6 0 0 1 6-6ZM18.10 8.60a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0Z', '#2C5299'], ['M6.80 21.00a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0Z', BG], ['M20.00 11.40 L21.48 15.96 L26.28 15.96 L22.40 18.78 L23.88 23.34 L20.00 20.52 L16.12 23.34 L17.60 18.78 L13.72 15.96 L18.52 15.96Z', '#FBFCFD'], ['M14.00 27.00 L26.00 27.00 L26.00 28.80 L14.00 28.80ZM14.00 31.00 L23.00 31.00 L23.00 32.80 L14.00 32.80Z', '#FBFCFD']],
  },
  {
    key: '4',
    name: 'Rating Dial',
    idea: 'A gauge with 10 segments, one per 10% rating step, and a star at the pivot.',
    note: 'Ties straight to the calculator. Reads as a speedometer if you miss the 10 steps.',
    paths: [['M2.03 26.92 L2.58 23.47 L9.84 25.36 L9.52 27.37ZM3.25 21.42 L4.83 18.31 L11.15 22.35 L10.23 24.16ZM6.10 16.57 L8.57 14.10 L13.33 19.89 L11.89 21.33ZM10.31 12.83 L13.42 11.25 L16.16 18.23 L14.35 19.15ZM15.47 10.58 L18.92 10.03 L19.37 17.52 L17.36 17.84ZM21.08 10.03 L24.53 10.58 L22.64 17.84 L20.63 17.52ZM26.58 11.25 L29.69 12.83 L25.65 19.15 L23.84 18.23Z', '#2C5299'], ['M31.43 14.10 L33.90 16.57 L28.11 21.33 L26.67 19.89ZM35.17 18.31 L36.75 21.42 L29.77 24.16 L28.85 22.35ZM37.42 23.47 L37.97 26.92 L30.48 27.37 L30.16 25.36Z', '#3D6CC2'], ['M18.22 26.71 L29.40 15.06 L21.78 29.29Z', '#B22234'], ['M14.40 28.00a5.6 5.6 0 1 0 11.2 0a5.6 5.6 0 1 0 -11.2 0Z', '#2C5299'], ['M20.00 24.60 L20.85 27.23 L23.61 27.23 L21.38 28.85 L22.23 31.47 L20.00 29.85 L17.77 31.47 L18.62 28.85 L16.39 27.23 L19.15 27.23Z', '#FBFCFD']],
  },
  {
    key: '5',
    name: 'Medal V',
    idea: 'Your Stars & Stripes V as a ribbon, holding a gold medal with a star.',
    note: 'Keeps the V you liked and adds a strong, simple symbol. Uses the site gold.',
    paths: [['M4.00 3.00 L12.00 3.00 L20.00 19.00 L16.00 24.00Z', '#2C5299'], ['M10.50 5.60 L11.08 7.40 L12.97 7.40 L11.44 8.51 L12.03 10.30 L10.50 9.19 L8.97 10.30 L9.56 8.51 L8.03 7.40 L9.92 7.40Z', '#FBFCFD'], ['M21.95 21.44 L24.00 24.00 L24.00 24.00 L24.00 24.00 L36.00 3.00ZM32.00 3.00 L28.00 3.00 L28.00 3.00 L28.00 3.00 L20.36 18.27Z', '#B22234'], ['M36.00 3.00 L32.00 3.00 L20.36 18.27 L20.00 19.00 L21.95 21.44 L36.00 3.00Z', '#FBFCFD'], ['M11.00 28.50a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z', '#F0B43C'], ['M20.00 22.60 L21.44 27.02 L26.09 27.02 L22.33 29.76 L23.76 34.18 L20.00 31.44 L16.24 34.18 L17.67 29.76 L13.91 27.02 L18.56 27.02Z', '#2C5299']],
  },
  {
    key: '6',
    name: 'Flag Check',
    idea: 'A checkmark with a star arm and a striped arm: claim approved.',
    note: 'Runner-up. Was the official mark before the return to the Flag V.',
    paths: [['M1.30 21.80 L15.03 37.49 L14.97 24.51 L7.70 16.20Z', '#2C5299'], ['M9.15 21.40 L9.87 23.61 L12.19 23.61 L10.31 24.98 L11.03 27.19 L9.15 25.82 L7.27 27.19 L7.99 24.98 L6.11 23.61 L8.43 23.61Z', '#FBFCFD'], ['M34.57 4.34 L33.28 3.23 L33.28 3.23 L33.28 3.23 L14.97 24.51 L14.98 27.11ZM37.14 6.55 L35.86 5.45 L14.99 29.70 L15.01 32.30ZM15.03 37.49 L39.72 8.77 L39.72 8.77 L38.43 7.66 L15.02 34.89 L15.03 37.49Z', '#B22234'], ['M35.86 5.45 L34.57 4.34 L14.98 27.11 L14.99 29.70ZM38.43 7.66 L37.14 6.55 L15.01 32.30 L15.02 34.89Z', '#FBFCFD']],
  },
  {
    key: 'A',
    name: 'Flag V',
    idea: 'A V cut from a folded flag. The two blues are the two sides of the fold.',
    note: 'Official mark, the original favorite. The site’s colours, header, icons and share image are built from it.',
    paths: [['M2.50 4.50 L13.70 4.50 L20.00 16.50 L20.00 35.50Z', '#2C5299'], ['M37.50 4.50 L26.30 4.50 L20.00 16.50 L20.00 35.50Z', '#3D6CC2'], ['M10.90 6.50 L11.64 8.78 L14.04 8.78 L12.10 10.19 L12.84 12.47 L10.90 11.06 L8.96 12.47 L9.70 10.19 L7.76 8.78 L10.16 8.78ZM29.10 6.50 L29.84 8.78 L32.24 8.78 L30.30 10.19 L31.04 12.47 L29.10 11.06 L27.16 12.47 L27.90 10.19 L25.96 8.78 L28.36 8.78ZM20.00 22.10 L20.74 24.38 L23.14 24.38 L21.20 25.79 L21.94 28.07 L20.00 26.66 L18.06 28.07 L18.80 25.79 L16.86 24.38 L19.26 24.38Z', '#FBFCFD']],
  },
  {
    key: 'A2',
    name: 'Stars & Stripes V',
    idea: 'One arm is the blue star field, the other is red and white stripes: the whole flag in a V.',
    note: 'Runner-up. Was the official mark before the Flag Check.',
    paths: [['M2.50 4.50 L13.70 4.50 L20.00 16.50 L20.00 35.50Z', '#2C5299'], ['M35.26 4.50 L33.02 4.50 L20.00 27.56 L20.00 31.53ZM30.78 4.50 L28.54 4.50 L20.00 19.63 L20.00 23.60Z', '#FBFCFD'], ['M37.50 4.50 L37.50 4.50 L35.26 4.50 L20.00 31.53 L20.00 35.50ZM33.02 4.50 L30.78 4.50 L20.00 23.60 L20.00 27.56ZM28.54 4.50 L26.30 4.50 L26.30 4.50 L26.30 4.50 L20.00 16.50 L20.00 19.63Z', '#B22234'], ['M10.90 6.50 L11.64 8.78 L14.04 8.78 L12.10 10.19 L12.84 12.47 L10.90 11.06 L8.96 12.47 L9.70 10.19 L7.76 8.78 L10.16 8.78ZM15.40 18.20 L16.07 20.27 L18.25 20.27 L16.49 21.55 L17.16 23.63 L15.40 22.35 L13.64 23.63 L14.31 21.55 L12.55 20.27 L14.73 20.27Z', '#FBFCFD']],
  },
];

export function ConceptMark({ concept, size, bg }: { concept: Concept; size: number; bg: string }) {
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${concept.vb ?? 40} ${concept.vb ?? 40}`} aria-hidden>
      {concept.paths.map(([d, fill], i) => <Path key={i} d={d} fill={fill === BG ? bg : fill} />)}
    </Svg>
  );
}

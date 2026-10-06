// The folded-flag V concepts, for the test-site Logo page. They sit on the page with no tile behind them.
// The live mark (Mark.tsx) is still concept A on the ink tile.
import Svg, { Path } from 'react-native-svg';

// viewBox crops B and C, which were drawn inside a 40px tile, so all five fill the same space.
type Concept = { key: string; name: string; idea: string; note: string; paths: [string, string][]; viewBox?: string };

export const CONCEPTS: Concept[] = [
  {
    key: 'A',
    name: 'Flag V',
    idea: 'A V cut from a folded flag. The two blues are the two sides of the fold.',
    note: 'The original favorite, now without the navy tile. Reads as a V even at 16px.',
    paths: [['M2.50 4.50 L13.70 4.50 L20.00 16.50 L20.00 35.50Z', '#2C5299'], ['M37.50 4.50 L26.30 4.50 L20.00 16.50 L20.00 35.50Z', '#3D6CC2'], ['M10.90 6.50 L11.64 8.78 L14.04 8.78 L12.10 10.19 L12.84 12.47 L10.90 11.06 L8.96 12.47 L9.70 10.19 L7.76 8.78 L10.16 8.78ZM29.10 6.50 L29.84 8.78 L32.24 8.78 L30.30 10.19 L31.04 12.47 L29.10 11.06 L27.16 12.47 L27.90 10.19 L25.96 8.78 L28.36 8.78ZM20.00 22.10 L20.74 24.38 L23.14 24.38 L21.20 25.79 L21.94 28.07 L20.00 26.66 L18.06 28.07 L18.80 25.79 L16.86 24.38 L19.26 24.38Z', '#FBFCFD']],
  },
  {
    key: 'A2',
    name: 'Stars & Stripes V',
    idea: 'One arm is the blue star field, the other is red and white stripes: the whole flag in a V.',
    note: 'The most clearly American of the set, and still a clean V at 16px.',
    paths: [['M2.50 4.50 L13.70 4.50 L20.00 16.50 L20.00 35.50Z', '#2C5299'], ['M35.26 4.50 L33.02 4.50 L20.00 27.56 L20.00 31.53ZM30.78 4.50 L28.54 4.50 L20.00 19.63 L20.00 23.60Z', '#FBFCFD'], ['M37.50 4.50 L37.50 4.50 L35.26 4.50 L20.00 31.53 L20.00 35.50ZM33.02 4.50 L30.78 4.50 L20.00 23.60 L20.00 27.56ZM28.54 4.50 L26.30 4.50 L26.30 4.50 L26.30 4.50 L20.00 16.50 L20.00 19.63Z', '#B22234'], ['M10.90 6.50 L11.64 8.78 L14.04 8.78 L12.10 10.19 L12.84 12.47 L10.90 11.06 L8.96 12.47 L9.70 10.19 L7.76 8.78 L10.16 8.78ZM15.40 18.20 L16.07 20.27 L18.25 20.27 L16.49 21.55 L17.16 23.63 L15.40 22.35 L13.64 23.63 L14.31 21.55 L12.55 20.27 L14.73 20.27Z', '#FBFCFD']],
  },
  {
    key: 'A3',
    name: 'Folds V',
    idea: 'Each arm is made of the triangle folds of a presented flag, in two blues, with a star on top.',
    note: 'The most direct nod to the folded memorial flag. Busier, so the folds fade out below 32px.',
    paths: [['M2.50 4.50 L13.70 4.50 L9.27 16.50ZM9.27 16.50 L20.00 16.50 L15.20 27.00ZM15.20 27.00 L20.00 27.00 L20.00 35.50ZM26.30 4.50 L30.73 16.50 L20.00 16.50ZM20.00 16.50 L24.80 27.00 L20.00 27.00Z', '#2C5299'], ['M13.70 4.50 L9.27 16.50 L20.00 16.50ZM20.00 16.50 L15.20 27.00 L20.00 27.00ZM37.50 4.50 L26.30 4.50 L30.73 16.50ZM30.73 16.50 L20.00 16.50 L24.80 27.00ZM24.80 27.00 L20.00 27.00 L20.00 35.50Z', '#3D6CC2'], ['M8.60 5.40 L9.16 7.13 L10.98 7.13 L9.51 8.20 L10.07 9.92 L8.60 8.86 L7.13 9.92 L7.69 8.20 L6.22 7.13 L8.04 7.13ZM31.40 5.40 L31.96 7.13 L33.78 7.13 L32.31 8.20 L32.87 9.92 L31.40 8.86 L29.93 9.92 L30.49 8.20 L29.02 7.13 L30.84 7.13Z', '#FBFCFD']],
  },
  {
    key: 'B',
    name: 'Crease V',
    idea: 'A point-down folded flag with a gold V crease and one star.',
    note: 'Strongest at tiny sizes and uses the site gold, but says "flag" more than "V".',
    viewBox: '4 6 32 32',
    paths: [
      ['M6.5 11H33.5L20 33Z', '#3D6CC2'],
      ['M11.2 11H15.4L20 18.6 24.6 11H28.8L20 25.4Z', '#F0B43C'],
      ['M20.00 11.50 L20.47 12.95 L22.00 12.95 L20.76 13.85 L21.23 15.30 L20.00 14.40 L18.77 15.30 L19.24 13.85 L18.00 12.95 L19.53 12.95Z', '#FBFCFD'],
    ],
  },
  {
    key: 'C',
    name: 'Star V',
    idea: 'A point-down folded flag with five stars set in a V.',
    note: 'Closest to a real memorial flag, but the stars blur into a triangle at 16px.',
    viewBox: '4 6 32 32',
    paths: [
      ['M6 10.5H34L20 33.5Z', '#3D6CC2'],
      ['M11.50 11.70 L12.02 13.29 L13.69 13.29 L12.34 14.27 L12.85 15.86 L11.50 14.88 L10.15 15.86 L10.66 14.27 L9.31 13.29 L10.98 13.29ZM15.70 17.10 L16.22 18.69 L17.89 18.69 L16.54 19.67 L17.05 21.26 L15.70 20.28 L14.35 21.26 L14.86 19.67 L13.51 18.69 L15.18 18.69ZM20.00 22.70 L20.52 24.29 L22.19 24.29 L20.84 25.27 L21.35 26.86 L20.00 25.88 L18.65 26.86 L19.16 25.27 L17.81 24.29 L19.48 24.29ZM24.30 17.10 L24.82 18.69 L26.49 18.69 L25.14 19.67 L25.65 21.26 L24.30 20.28 L22.95 21.26 L23.46 19.67 L22.11 18.69 L23.78 18.69ZM28.50 11.70 L29.02 13.29 L30.69 13.29 L29.34 14.27 L29.85 15.86 L28.50 14.88 L27.15 15.86 L27.66 14.27 L26.31 13.29 L27.98 13.29Z', '#FBFCFD'],
    ],
  },
];

export function ConceptMark({ concept, size }: { concept: Concept; size: number }) {
  return (
    <Svg width={size} height={size} viewBox={concept.viewBox ?? '0 0 40 40'} aria-hidden>
      {concept.paths.map(([d, fill], i) => <Path key={i} d={d} fill={fill} />)}
    </Svg>
  );
}

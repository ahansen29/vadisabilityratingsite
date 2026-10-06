// The three folded-flag V concepts, for the test-site Logo page. A is the live mark (Mark.tsx).
import Svg, { Path, Rect } from 'react-native-svg';
import { FOLD_LEFT, FOLD_RIGHT, STARS } from './Mark';

type Concept = { key: string; name: string; idea: string; note: string; paths: [string, string][] };

export const CONCEPTS: Concept[] = [
  {
    key: 'A',
    name: 'Flag V',
    idea: 'A V cut from a folded flag. The two blues are the two sides of the fold.',
    note: 'Live on the test site now. Reads as a V even at 16px.',
    paths: [[FOLD_LEFT, '#2C5299'], [FOLD_RIGHT, '#3D6CC2'], [STARS, '#FBFCFD']],
  },
  {
    key: 'B',
    name: 'Crease V',
    idea: 'A point-down folded flag with a gold V crease and one star.',
    note: 'Strongest at tiny sizes and uses the site gold, but says "flag" more than "V".',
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
    paths: [
      ['M6 10.5H34L20 33.5Z', '#3D6CC2'],
      ['M11.50 11.70 L12.02 13.29 L13.69 13.29 L12.34 14.27 L12.85 15.86 L11.50 14.88 L10.15 15.86 L10.66 14.27 L9.31 13.29 L10.98 13.29ZM15.70 17.10 L16.22 18.69 L17.89 18.69 L16.54 19.67 L17.05 21.26 L15.70 20.28 L14.35 21.26 L14.86 19.67 L13.51 18.69 L15.18 18.69ZM20.00 22.70 L20.52 24.29 L22.19 24.29 L20.84 25.27 L21.35 26.86 L20.00 25.88 L18.65 26.86 L19.16 25.27 L17.81 24.29 L19.48 24.29ZM24.30 17.10 L24.82 18.69 L26.49 18.69 L25.14 19.67 L25.65 21.26 L24.30 20.28 L22.95 21.26 L23.46 19.67 L22.11 18.69 L23.78 18.69ZM28.50 11.70 L29.02 13.29 L30.69 13.29 L29.34 14.27 L29.85 15.86 L28.50 14.88 L27.15 15.86 L27.66 14.27 L26.31 13.29 L27.98 13.29Z', '#FBFCFD'],
    ],
  },
];

export function ConceptMark({ concept, size, edge }: { concept: Concept; size: number; edge?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <Rect x={0.5} y={0.5} width={39} height={39} rx={9.5} fill="#0E1A2B" stroke={edge ?? '#0E1A2B'} strokeWidth={1} />
      {concept.paths.map(([d, fill], i) => <Path key={i} d={d} fill={fill} />)}
    </Svg>
  );
}

// Design tokens. Ink and amber: a light, quiet page in near-black navy ink, with one amber accent
// for the things you act on (primary button, progress, the % sign). Dark is reserved for answers:
// every result sits on the ink "instrument" panel, in both themes.
export type Palette = {
  scheme: 'light' | 'dark';
  bg: string;        // page background
  surface: string;   // panels, cards, inputs
  row: string;       // subtle filled rows inside panels
  band: string;      // full-width tinted sections
  border: string;
  line: string;      // dividers inside panels
  text: string;
  ink: string;       // headings and big numbers
  muted: string;
  muted2: string;
  steel: string;     // links
  sel: string;       // selected buttons / chips
  navy: string;      // the result instrument (and the phone summary bar)
  white: string;     // text on navy / selected
  onGold: string;    // text on amber buttons
  gold: string;      // the amber accent
  goldSoft: string;  // badge + highlighted row background
  goldInk: string;   // text on goldSoft, and amber-ish text on light surfaces
  green: string;
  red: string;
  sky: string;       // links on the instrument
  nightLine: string;
  nightCard: string;
  nightTrack: string;
  nightMuted: string;
  nightText: string;
  nightText2: string;
  shadeFrom: [number, number, number]; // pay chart: lowest pay
  shadeTo: [number, number, number];   // pay chart: highest pay
};

const shared = {
  navy: '#0E1A2B',
  white: '#FBFCFD',
  onGold: '#0E1A2B',
  gold: '#F0B43C',
  sky: '#F3C463',
  nightLine: '#26344A',
  nightCard: '#17243A',
  nightTrack: '#07101C',
  nightMuted: '#9AA6B8',
  nightText: '#C9D1DC',
  nightText2: '#E2E7EE',
};

export const LIGHT: Palette = {
  ...shared,
  scheme: 'light',
  bg: '#F6F7F8',
  surface: '#FFFFFF',
  row: '#F0F2F4',
  band: '#EDEFF2',
  border: '#D3D8DF',
  line: '#E5E8EC',
  text: '#1C2533',
  ink: '#0E1A2B',
  muted: '#465163',
  muted2: '#5C6879',
  steel: '#0E1A2B',
  sel: '#0E1A2B',
  goldSoft: '#FCEFD2',
  goldInk: '#7A4F00',
  green: '#23704A',
  red: '#B42E3F',
  shadeFrom: [246, 247, 248],
  shadeTo: [150, 172, 204],
};

export const DARK: Palette = {
  ...shared,
  scheme: 'dark',
  navy: '#16223A',
  bg: '#0A1018',
  surface: '#111925',
  row: '#18212E',
  band: '#0E151F',
  border: '#2A3443',
  line: '#1D2633',
  text: '#E4E8EE',
  ink: '#F4F6F9',
  muted: '#B4BDCA',
  muted2: '#8E99A9',
  steel: '#F4F6F9',
  sel: '#2D3F5E',
  goldSoft: '#3A2E14',
  goldInk: '#F3C463',
  green: '#6FCF97',
  red: '#F08A96',
  shadeFrom: [17, 25, 37],
  shadeTo: [52, 82, 128],
};

// One family, two widths. Archivo Expanded carries headlines and every number (wide, steady, like an
// instrument readout); regular-width Archivo carries reading text. Self-hosted static cuts, ~14 KB each.
export const F = {
  head: 'ArchivoExpanded-SemiBold',
  headBold: 'ArchivoExpanded-Bold',
  headSemi: 'Archivo-SemiBold',
  body: 'Archivo-Regular',
  bodySemi: 'Archivo-SemiBold',
  bodyBold: 'Archivo-SemiBold',
  // Small labels and figures. Same family as the body; figures should also set fontVariant: ['tabular-nums'].
  mono: 'Archivo-Medium',
  monoSemi: 'Archivo-SemiBold',
  num: 'ArchivoExpanded-SemiBold',
};

// Shape rule: anything you press is a pill (buttons, chips, toggles, steppers); keypad keys are 12;
// panels are R_SM; the result instrument is R.
export const R = 20;
export const R_SM = 14;
export const R_KEY = 12;
export const PILL = 999;
export const MAX_W = 1120;
// Wider than this, the calculator puts results beside the inputs.
export const WIDE = 900;

// Pay chart cell colour, 0..1 from low to high pay.
export function shade(C: Palette, t: number) {
  return `rgb(${C.shadeFrom.map((x, i) => Math.round(x + (C.shadeTo[i] - x) * t)).join(',')})`;
}

// "How your ratings combine" bar, on navy: amber for the first (largest) rating, then steel that dims as
// each later rating takes a smaller share of what's left. barInk gives readable text for each slice.
export const BAR_PALETTE = ['#F0B43C', '#CCD8E8', '#AEC0DA', '#91A9CC', '#7792BD', '#627FAF', '#506DA0', '#425D8E'];
export const barInk = (i: number) => ((i % BAR_PALETTE.length) < 5 ? '#0E1A2B' : '#FBFCFD');

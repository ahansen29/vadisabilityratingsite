// Design tokens, built from the Flag V mark. Flag blue is the brand: primary buttons, selected keys, links.
// Answers sit on the navy "instrument" panel (a deep version of flag blue) in both themes; on that panel the
// highlight is signal blue (the `gold` token, kept by name so components didn't churn). Fold blue is the lit side
// of the fold in the mark. The mark has no red, and the UI keeps red for errors only.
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
  onGold: string;    // text on signal blue
  gold: string;      // signal blue: highlights on the navy instrument (the % sign, progress, totals)
  brand: string;     // flag blue: primary buttons and selected states on the page
  onBrand: string;   // text on flag blue
  goldSoft: string;  // soft blue tint: badges, highlighted rows, notes
  goldInk: string;   // text on goldSoft, and accent text on light surfaces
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

// The mark's own colours (blue and fold blue), plus the navy and signal blue built from them.
export const BRAND = { blue: '#2C5299', fold: '#3D6CC2', navy: '#12224A', signal: '#9DC0FF' };

const shared = {
  navy: BRAND.navy,
  white: '#FBFCFD',
  onGold: BRAND.navy,
  gold: BRAND.signal,
  brand: BRAND.blue,
  onBrand: '#FFFFFF',
  sky: '#BBD2FF',
  nightLine: '#2A3D66',
  nightCard: '#1A2D5A',
  nightTrack: '#0B1633',
  nightMuted: '#A3B2CE',
  nightText: '#CBD5E8',
  nightText2: '#E3E9F4',
};

export const LIGHT: Palette = {
  ...shared,
  scheme: 'light',
  bg: '#F5F7FA',
  surface: '#FFFFFF',
  row: '#EEF2F7',
  band: '#E9EEF5',
  border: '#D0D8E3',
  line: '#E2E8F0',
  text: '#18233A',
  ink: BRAND.navy,
  muted: '#44506A',
  muted2: '#5A6680',
  steel: BRAND.blue,
  sel: BRAND.blue,
  goldSoft: '#E4ECFA',
  goldInk: '#23468C',
  green: '#23704A',
  red: '#B42E3F',
  shadeFrom: [245, 247, 250],
  shadeTo: [132, 160, 218],
};

export const DARK: Palette = {
  ...shared,
  scheme: 'dark',
  navy: '#15264F',
  bg: '#09101F',
  surface: '#101A2C',
  row: '#16223A',
  band: '#0D1628',
  border: '#283652',
  line: '#1B2740',
  text: '#E4E8EE',
  ink: '#F4F6FB',
  muted: '#B4BFD2',
  muted2: '#8E9AB2',
  steel: BRAND.signal,
  sel: BRAND.blue,
  goldSoft: '#16294F',
  goldInk: '#AFC9FF',
  green: '#6FCF97',
  red: '#F08A96',
  shadeFrom: [16, 26, 44],
  shadeTo: [44, 82, 153],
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

// "How your ratings combine" bar, on navy: signal blue for the first (largest) rating, then pale steel that
// dims as each later rating takes a smaller share of what's left. barInk gives readable text for each slice.
export const BAR_PALETTE = ['#9DC0FF', '#DCE5F2', '#C2D0E6', '#A6B9D8', '#8AA2C9', '#6F8BBA', '#5A77A8', '#4A6596'];
export const barInk = (i: number) => ((i % BAR_PALETTE.length) < 6 ? '#12224A' : '#FBFCFD');

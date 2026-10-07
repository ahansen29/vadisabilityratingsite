// Design tokens, from the brand kit (the Brand tab). Service Navy anchors headings and the results "instrument";
// Flag Blue is for action (primary buttons, selected keys, links); Medal Brass is the highlight on the instrument
// (the % sign, progress, totals; the `gold` token); Field Olive means done or verified; Old Glory Red lives in the
// mark and brand details only, never on buttons. Light mode is warm parchment with soft ivory cards instead of
// stark white; dark mode is Service Navy, the logo's colour.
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
  onGold: string;    // text on brass
  gold: string;      // medal brass: highlights on the instrument (the % sign, progress, totals)
  brand: string;     // flag blue: primary buttons and selected states on the page
  onBrand: string;   // text on flag blue
  goldSoft: string;  // soft brass tint: badges, highlighted rows, notes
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

// The kit's named colours. The mark uses blue, red and white.
export const BRAND = {
  navy: '#14284B', blue: '#2C5299', red: '#B22234', brass: '#C8962E', olive: '#4E6B3E', signal: '#9DC0FF',
  parchment: '#F4F1E8', ivory: '#FCFAF5',
};

const shared = {
  gold: BRAND.brass,
  brand: BRAND.blue,
  onBrand: '#FFFFFF',
  sky: BRAND.signal,
};

export const LIGHT: Palette = {
  ...shared,
  scheme: 'light',
  bg: BRAND.parchment,
  surface: BRAND.ivory,
  row: '#F0ECE2',
  band: '#ECE7DB',
  border: '#DAD3C3',
  line: '#E6E0D2',
  text: '#18233A',
  ink: BRAND.navy,
  muted: '#4A5367',
  muted2: '#5E6678',
  steel: BRAND.blue,
  sel: BRAND.blue,
  navy: BRAND.navy,
  white: '#FBF8F1',
  onGold: BRAND.navy,
  goldSoft: '#F3E8CC',
  goldInk: '#7A5810',
  green: BRAND.olive,
  red: '#B42E3F',
  nightLine: '#2B4170',
  nightCard: '#1C3460',
  nightTrack: '#0C1A33',
  nightMuted: '#A9B6CF',
  nightText: '#CDD6E6',
  nightText2: '#E6EBF3',
  shadeFrom: [244, 241, 232],
  shadeTo: [140, 164, 212],
};

// Dark mode is Service Navy, the logo's own colour: navy page, slightly lighter navy cards, and a deeper navy
// instrument with the same brass highlights. Selected keys use a brighter blue so they stand out from the cards.
export const DARK: Palette = {
  ...shared,
  scheme: 'dark',
  bg: BRAND.navy,
  surface: '#1A3158',
  row: '#213962',
  band: '#172D53',
  border: '#2F4875',
  line: '#243C66',
  text: '#E9E5DC',
  ink: '#F3EFE6',
  muted: '#C3CBDA',
  muted2: '#A3AFC6',
  steel: BRAND.signal,
  sel: '#3D6CC2',
  brand: '#3D6CC2',
  navy: '#0D1C38',
  white: '#F3EFE6',
  onGold: BRAND.navy,
  goldSoft: '#2A3A5C',
  goldInk: '#E2B85A',
  green: '#8DBF7A',
  red: '#F08A96',
  nightLine: '#2B4170',
  nightCard: '#1C3360',
  nightTrack: '#081429',
  nightMuted: '#A9B6CF',
  nightText: '#CDD6E6',
  nightText2: '#E6EBF3',
  shadeFrom: [26, 49, 88],
  shadeTo: [70, 108, 180],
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

// "How your ratings combine" bar, on the instrument: brass for the first (largest) rating, then pale steel that
// dims as each later rating takes a smaller share of what's left. barInk gives readable text for each slice.
export const BAR_PALETTE = ['#C8962E', '#DCE5F2', '#C2D0E6', '#A6B9D8', '#8AA2C9', '#6F8BBA', '#5A77A8', '#4A6596'];
export const barInk = (i: number) => ((i % BAR_PALETTE.length) < 6 ? '#14284B' : '#FBF8F1');

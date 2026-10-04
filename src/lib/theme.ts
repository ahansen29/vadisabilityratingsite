// Design tokens. "Dress blues": deep navy, brass, and cool steel; dark mode keeps the same identity.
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
  steel: string;     // links and accents
  sel: string;       // selected buttons / chips
  navy: string;      // brand: header, hero, footer, result cards
  white: string;     // text on navy / selected
  onGold: string;    // text on gold buttons
  gold: string;
  goldSoft: string;  // badge + highlighted row background
  goldInk: string;   // text on goldSoft
  green: string;
  red: string;
  sky: string;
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
  navy: '#14213D',
  white: '#FFFFFF',
  onGold: '#14213D',
  gold: '#D4A23A',
  sky: '#A9C4E6',
  nightLine: '#2B3A57',
  nightCard: '#1D2B4A',
  nightTrack: '#0C152A',
  nightMuted: '#9AA6BC',
  nightText: '#C8D0DE',
  nightText2: '#E0E6EF',
};

export const LIGHT: Palette = {
  ...shared,
  scheme: 'light',
  bg: '#F2F4F7',
  surface: '#FFFFFF',
  row: '#EDF0F4',
  band: '#E7EBF1',
  border: '#CFD6E0',
  line: '#E2E7EE',
  text: '#1A2230',
  ink: '#14213D',
  muted: '#3F4B5E',
  muted2: '#5D6878',
  steel: '#22558C',
  sel: '#14213D',
  goldSoft: '#F5EAD0',
  goldInk: '#6A4E10',
  green: '#2E7D4F',
  red: '#B23A48',
  shadeFrom: [242, 244, 247],
  shadeTo: [132, 170, 214],
};

export const DARK: Palette = {
  ...shared,
  scheme: 'dark',
  navy: '#111C34',
  bg: '#0A1222',
  surface: '#121C30',
  row: '#18243B',
  band: '#0E172A',
  border: '#283753',
  line: '#1F2C45',
  text: '#E3E8EF',
  ink: '#F2F5F9',
  muted: '#B5BFCD',
  muted2: '#8D99AD',
  steel: '#A9C4E6',
  sel: '#2F5C93',
  goldSoft: '#3A3016',
  goldInk: '#EBCB80',
  green: '#6FCF97',
  red: '#F08A96',
  shadeFrom: [18, 28, 48],
  shadeTo: [47, 92, 147],
};

// Barlow Condensed carries headings and every number (stencil-on-equipment); Barlow carries reading text.
export const F = {
  head: 'BarlowCondensed_700Bold',
  headBold: 'BarlowCondensed_700Bold',
  headSemi: 'Barlow_600SemiBold',
  body: 'Barlow_400Regular',
  bodySemi: 'Barlow_600SemiBold',
  bodyBold: 'Barlow_700Bold',
  // Small labels and figures. Same family as the body; figures should also set fontVariant: ['tabular-nums'].
  mono: 'Barlow_500Medium',
  monoSemi: 'Barlow_600SemiBold',
  num: 'BarlowCondensed_600SemiBold',
};

// Radius by rank: controls are tight, the result instrument is soft.
export const R = 14;
export const R_SM = 8;
export const MAX_W = 1120;
// Wider than this, the calculator puts results beside the inputs.
export const WIDE = 900;

// Pay chart cell colour, 0..1 from low to high pay.
export function shade(C: Palette, t: number) {
  return `rgb(${C.shadeFrom.map((x, i) => Math.round(x + (C.shadeTo[i] - x) * t)).join(',')})`;
}

// "How your ratings combine" bar, on navy: brass for the first (largest) rating, then steel that dims as
// each later rating takes a smaller share of what's left. barInk gives readable text for each slice.
export const BAR_PALETTE = ['#D4A23A', '#B9D0EC', '#97B6DD', '#7A9FD0', '#6189BF', '#4E76AD', '#40659A', '#355686'];
export const barInk = (i: number) => ((i % BAR_PALETTE.length) < 5 ? '#14213D' : '#FFFFFF');

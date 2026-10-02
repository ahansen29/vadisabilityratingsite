// Design tokens. Light values come from the original site's styles.css; dark mode keeps the navy/gold identity.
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
  navy: '#1B2A41',
  white: '#FFFFFF',
  onGold: '#1B2A41',
  gold: '#C9A227',
  sky: '#8FB3D6',
  nightLine: '#33445F',
  nightCard: '#243653',
  nightTrack: '#121C2D',
  nightMuted: '#9AA4B6',
  nightText: '#C9CFDA',
  nightText2: '#DCE1EA',
};

export const LIGHT: Palette = {
  ...shared,
  scheme: 'light',
  bg: '#F7F8FA',
  surface: '#FFFFFF',
  row: '#F1F4F8',
  band: '#EFF2F6',
  border: '#D9DEE5',
  line: '#E6EAF0',
  text: '#1F2933',
  ink: '#1B2A41',
  muted: '#4A5568',
  muted2: '#6B7280',
  steel: '#2F5D8A',
  sel: '#1B2A41',
  goldSoft: '#F6EDCB',
  goldInk: '#6B5410',
  green: '#2E7D4F',
  red: '#B23A48',
  shadeFrom: [247, 248, 250],
  shadeTo: [143, 179, 214],
};

export const DARK: Palette = {
  ...shared,
  scheme: 'dark',
  navy: '#16233A',
  bg: '#0D1420',
  surface: '#161F2E',
  row: '#1D2838',
  band: '#111A28',
  border: '#2C3A50',
  line: '#243147',
  text: '#E3E8EF',
  ink: '#F1F4F8',
  muted: '#B4BDCA',
  muted2: '#8E99AA',
  steel: '#8FB3D6',
  sel: '#3A6D9F',
  goldSoft: '#3A3218',
  goldInk: '#E8D386',
  green: '#6FCF97',
  red: '#F08A96',
  shadeFrom: [22, 31, 46],
  shadeTo: [58, 109, 159],
};

export const F = {
  head: 'Archivo_800ExtraBold',
  headBold: 'Archivo_700Bold',
  headSemi: 'Archivo_600SemiBold',
  body: 'PublicSans_400Regular',
  bodySemi: 'PublicSans_600SemiBold',
  bodyBold: 'PublicSans_700Bold',
  mono: 'IBMPlexMono_500Medium',
  monoSemi: 'IBMPlexMono_600SemiBold',
};

export const R = 12;
export const MAX_W = 1120;
// Wider than this, the calculator puts results beside the inputs.
export const WIDE = 900;

// Pay chart cell colour, 0..1 from low to high pay.
export function shade(C: Palette, t: number) {
  return `rgb(${C.shadeFrom.map((x, i) => Math.round(x + (C.shadeTo[i] - x) * t)).join(',')})`;
}

// "How your ratings combine" bar: one clearly different color per rating, each readable with navy text.
export const BAR_PALETTE = ['#C9A227', '#8FB3D6', '#6FBF8E', '#E8897A', '#B39DDB', '#5FC2C0', '#E6A15A', '#E89AC7'];

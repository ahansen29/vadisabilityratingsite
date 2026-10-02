import Svg, { Defs, G, Mask, Path, Rect } from 'react-native-svg';

// The Statue of Liberty's torch. Used as the light/dark switch: lit flame = light mode, flame out = dark mode.
// Details (inner flame, railing gaps, cup band, handle rings) are cut out with a mask so the background shows through.
export const TORCH_W = 64;
export const TORCH_H = 128;

const FLAME = 'M32 3C36 13 47 20 47 34C47 44 40.5 51 32 51C23.5 51 17 44 17 34C17 26 21 21 24.5 15C25.5 21 27.5 24 29.5 25.5C28.5 17 29.5 10 32 3Z';
const FLAME_CORE = 'M32 27C35 32 37.5 35.5 37.5 39.5C37.5 43 35 46 32 46C29 46 26.5 43 26.5 39.5C26.5 35.5 29 32 32 27Z';
// A thin wisp of smoke where the flame was.
const SMOKE = 'M32 50C27 44 37 38 32 31C28 25 35 20 32 13';

const BODY = [
  // gallery: platform, railing, lower rim
  'M9 53h46a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1Z',
  'M11 58h42v8H11Z',
  'M9 66h46v3H9Z',
  // cup
  'M12 71h40l-8 19H20Z',
  // collar
  'M21 92h22v4H21Z',
  // handle
  'M24 98h16l-3 26q-5 3-10 0Z',
].join('');

const BODY_CUTS = [
  // railing gaps
  'M14 60h4v4h-4ZM21 60h4v4h-4ZM28 60h3v4h-3ZM33 60h3v4h-3ZM39 60h4v4h-4ZM46 60h4v4h-4Z',
  // decorative band round the cup
  'M14.5 77h35l-.9 2H15.4Z',
  // rings on the handle
  'M22 106h20v2H22ZM22 115h20v2H22Z',
].join('');

type Props = { height?: number; lit?: boolean; color?: string; flameColor?: string; smokeColor?: string };

export function Torch({ height = 40, lit = true, color = '#FFFFFF', flameColor = '#E8B530', smokeColor = '#9AA4B6' }: Props) {
  return (
    <Svg width={(height * TORCH_W) / TORCH_H} height={height} viewBox={`0 0 ${TORCH_W} ${TORCH_H}`} aria-hidden>
      <Defs>
        <Mask id="torch-cuts" x="0" y="0" width={TORCH_W} height={TORCH_H} maskUnits="userSpaceOnUse">
          <Rect width={TORCH_W} height={TORCH_H} fill="#FFFFFF" />
          <Path d={BODY_CUTS} fill="#000000" />
          {lit ? <Path d={FLAME_CORE} fill="#000000" /> : null}
        </Mask>
      </Defs>
      <G mask="url(#torch-cuts)">
        <Path d={BODY} fill={color} />
        {lit ? <Path d={FLAME} fill={flameColor} /> : null}
      </G>
      {lit ? null : <Path d={SMOKE} stroke={smokeColor} strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.8} />}
    </Svg>
  );
}

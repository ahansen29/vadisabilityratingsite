// Test-site only: the brand kit. A slightly more colourful system built for trust and commitment. It stands on
// its own (no logo in it), so it works with whichever mark is chosen. Nothing here changes the live site's colours.
import { Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Mark, MarkSolid } from '@/components/Mark';
import { Ribbon } from '@/components/Ribbon';
import { Btn, Hero, MonoLabel, PageHead, Panel, PanelTitle, Wrap } from '@/components/ui';
import ratesJson from '@/data/rates.json';
import { SHOW_EXTRAS } from '@/lib/flags';
import { money } from '@/lib/format';
import { BRAND, F } from '@/lib/theme';
import { useTheme } from '@/lib/themeContext';
import NotFound from './+not-found';

// The kit's colours. Contrast figures are WCAG ratios against white, worked out once.
const K = {
  ...BRAND, ink: '#18233A', steel: '#55617A', brassInk: '#7A5810',
  sky: '#E3ECFA', brassSoft: '#F6ECD3', oliveSoft: '#E6EDDD', redSoft: '#F7E1E3',
};

type Swatch = { name: string; hex: string; rgb: string; role: string; contrast: string; dark?: boolean };
const CORE: Swatch[] = [
  { name: 'Service Navy', hex: K.navy, rgb: '20 40 75', role: 'The anchor. Headlines, the results panel, footers.', contrast: '14.6:1 on white · any text', dark: true },
  { name: 'Flag Blue', hex: K.blue, rgb: '44 82 153', role: 'Action. Primary buttons, links, selected keys.', contrast: '7.6:1 on white · any text', dark: true },
  { name: 'Parchment', hex: K.parchment, rgb: '244 241 232', role: 'Page background. Warm like a discharge paper, not cold app grey.', contrast: 'Navy on it: 13.0:1' },
  { name: 'Ivory', hex: K.ivory, rgb: '252 250 245', role: 'Cards and panels. Soft, never stark white.', contrast: 'Ink on it: 15.0:1' },
  { name: 'Ink', hex: K.ink, rgb: '24 35 58', role: 'Reading text.', contrast: '15.7:1 on white', dark: true },
  { name: 'Graphite', hex: K.graphite, rgb: '22 21 20', role: 'Dark mode background. Warm charcoal, not navy.', contrast: 'Soft white text on it: 14.5:1', dark: true },
];
const ACCENTS: Swatch[] = [
  { name: 'Old Glory Red', hex: K.red, rgb: '178 34 52', role: 'Commitment. Brand moments only: the service stripe, ribbons, a key fact.', contrast: '6.6:1 on white', dark: true },
  { name: 'Medal Brass', hex: K.brass, rgb: '200 150 46', role: 'Honor. Highlights on navy: the % sign, totals, “earned” moments.', contrast: '5.5:1 on navy · not for text on white', dark: true },
  { name: 'Field Olive', hex: K.olive, rgb: '78 107 62', role: 'Service. Verified sources, progress, success.', contrast: '6.0:1 on white', dark: true },
  { name: 'Signal Blue', hex: K.signal, rgb: '157 192 255', role: 'Clarity on dark. Secondary figures and links on navy.', contrast: '8.0:1 on navy' },
];
const SOFT: [string, string, string][] = [
  ['Sky', K.sky, 'Info notes'], ['Brass soft', K.brassSoft, 'Dates, updates'], ['Olive soft', K.oliveSoft, 'Sourced, verified'], ['Red soft', K.redSoft, 'Built by a veteran'],
];
const VALUES: [string, string, string][] = [
  ['Trust', K.navy, 'Every number is sourced to VA.gov or 38 CFR. Navy carries the answers.'],
  ['Commitment', K.red, 'Free for good, no sign-up, no pitch. Red marks the promise, never a warning.'],
  ['Honor', K.brass, 'Ratings are earned. Brass marks the moment you see yours.'],
  ['Service', K.olive, 'Built by a veteran to help the next one. Olive marks what’s checked and done.'],
];
// Share of a typical page, so the colour stays calm: mostly parchment and navy, accents as spice.
const MIX: [string, string, number][] = [
  ['Parchment', K.parchment, 52], ['Navy', K.navy, 24], ['Flag Blue', K.blue, 12], ['Brass', K.brass, 5], ['Olive', K.olive, 4], ['Red', K.red, 3],
];
const STAR = 'M12 2.5l2.24 6.9h7.26l-5.87 4.26 2.24 6.9L12 16.3l-5.87 4.26 2.24-6.9L2.5 9.4h7.26z';

function StarRule({ color, line }: { color: string; line: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <View style={{ flex: 1, height: 1, backgroundColor: line }} />
      <Svg width={16} height={16} viewBox="0 0 24 24" aria-hidden><Path d={STAR} fill={color} /></Svg>
      <View style={{ flex: 1, height: 1, backgroundColor: line }} />
    </View>
  );
}

export default function Brand() {
  const { C } = useTheme();
  if (!SHOW_EXTRAS) return <NotFound />;
  const h2 = (title: string, sub: string) => <PanelTitle sub={sub}>{title}</PanelTitle>;
  const swatches = (list: Swatch[]) => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 14 }}>
      {list.map((s) => (
        <View key={s.name} style={{ flexGrow: 1, flexBasis: 200, maxWidth: 300, borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: C.line, backgroundColor: C.surface }}>
          <View style={{ height: 96, backgroundColor: s.hex, padding: 12, justifyContent: 'flex-end' }}>
            <Text style={{ fontFamily: F.headBold, fontSize: 15, color: s.dark ? '#FFFFFF' : K.navy }}>{s.name}</Text>
          </View>
          <View style={{ padding: 12 }}>
            <MonoLabel>{`${s.hex} · RGB ${s.rgb}`}</MonoLabel>
            <Text style={{ fontFamily: F.body, fontSize: 14, lineHeight: 20, color: C.text, marginTop: 6 }}>{s.role}</Text>
            <Text style={{ fontFamily: F.mono, fontSize: 12, color: C.muted2, marginTop: 6 }}>{s.contrast}</Text>
          </View>
        </View>
      ))}
    </View>
  );
  const section = (children: React.ReactNode, band?: boolean) => (
    <View style={{ backgroundColor: band ? C.band : undefined, paddingVertical: 32 }}><Wrap>{children}</Wrap></View>
  );
  const pill = (label: string, bg: string, fg: string) => (
    <View key={label} style={{ backgroundColor: bg, borderRadius: 999, paddingVertical: 6, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Svg width={12} height={12} viewBox="0 0 24 24" aria-hidden><Path d={STAR} fill={fg} /></Svg>
      <Text style={{ fontFamily: F.bodySemi, fontSize: 13, color: fg }}>{label}</Text>
    </View>
  );

  return (
    <View>
      <PageHead crumbs={[['Brand kit', '/brand']]} title="Brand kit" description="Brand colours, type and rules." noindex />
      <Hero eyebrow="Test site only" title="Brand kit" lead="A warmer, more colourful system that says trust and commitment. It now runs the test site: parchment and soft ivory instead of stark white, warm graphite in dark mode, and the Stars & Stripes Chevrons in navy and white as the logo." />

      {section(
        <>
          {h2('The logo', 'The Stars & Stripes Chevrons in one colour, standing alone: Service Navy on light, white on navy and in dark mode. Calm, official-feeling, and readable at 16px.')}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 14 }}>
            <View style={{ flexGrow: 2, flexBasis: 360, backgroundColor: K.navy, borderRadius: 20, padding: 28, flexDirection: 'row', alignItems: 'center', gap: 18 }}>
              <MarkSolid size={84} color="#FFFFFF" />
              <View style={{ flexShrink: 1 }}>
                <Text style={{ fontFamily: F.headBold, fontSize: 24, lineHeight: 30, color: '#FFFFFF' }}>VA Disability Rating Tools</Text>
                <Text style={{ fontFamily: F.body, fontSize: 15, color: '#CDD6E6', marginTop: 4 }}>Built by a veteran, for veterans.</Text>
              </View>
            </View>
            <View style={{ flexGrow: 1, flexBasis: 240, backgroundColor: K.ivory, borderRadius: 20, padding: 28, flexDirection: 'row', alignItems: 'center', gap: 14, borderWidth: 1, borderColor: '#DAD3C3' }}>
              <Mark size={56} color={K.navy} />
              <Text style={{ fontFamily: F.bodySemi, fontSize: 18, color: K.navy, flexShrink: 1 }}>VA Disability Rating Tools</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 18, marginTop: 16 }}>
            {[96, 48, 32, 16].map((n) => <Mark key={n} size={n} />)}
            <Text style={{ fontFamily: F.mono, fontSize: 12, color: C.muted2 }}>96 · 48 · 32 · 16 px</Text>
          </View>
        </>,
      )}

      {section(
        <>
          {h2('What the colours stand for', 'Four values, four colours. Each colour has one job, so it means the same thing everywhere.')}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 14 }}>
            {VALUES.map(([v, c, d]) => (
              <Panel key={v} style={{ flexGrow: 1, flexBasis: 200, maxWidth: 300, borderTopWidth: 6, borderTopColor: c }}>
                <Text style={{ fontFamily: F.headBold, fontSize: 20, color: C.ink }}>{v}</Text>
                <Text style={{ fontFamily: F.body, fontSize: 14, lineHeight: 20, color: C.muted, marginTop: 6 }}>{d}</Text>
              </Panel>
            ))}
          </View>
        </>,
      )}

      {section(
        <>
          {h2('Core palette', 'Carries every page. Navy and Flag Blue pass AA for any text size on white and parchment.')}
          {swatches(CORE)}
          <View style={{ height: 24 }} />
          {h2('Accents', 'The colour. Used in small doses, each for one meaning. Red is never used for buttons.')}
          {swatches(ACCENTS)}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 18 }}>
            {SOFT.map(([n, hex, use]) => (
              <View key={n} style={{ flexGrow: 1, flexBasis: 140, maxWidth: 220 }}>
                <View style={{ height: 40, borderRadius: 10, backgroundColor: hex, borderWidth: 1, borderColor: C.line }} />
                <Text style={{ fontFamily: F.bodySemi, fontSize: 14, color: C.ink, marginTop: 6 }}>{n}</Text>
                <MonoLabel>{hex}</MonoLabel>
                <Text style={{ fontFamily: F.body, fontSize: 13, color: C.muted }}>{use}</Text>
              </View>
            ))}
          </View>
        </>, true,
      )}

      {section(
        <>
          {h2('How much of each', 'A page is mostly parchment and navy. The accents are spice: together they stay under an eighth of the page.')}
          <View style={{ flexDirection: 'row', height: 44, borderRadius: 10, overflow: 'hidden', marginTop: 14, borderWidth: 1, borderColor: C.line }}>
            {MIX.map(([n, c, p]) => <View key={n} style={{ flex: p, backgroundColor: c }} />)}
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginTop: 10 }}>
            {MIX.map(([n, c, p]) => (
              <View key={n} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <View style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: c, borderWidth: 1, borderColor: C.line }} />
                <Text style={{ fontFamily: F.mono, fontSize: 13, color: C.text }}>{`${n} ${p}%`}</Text>
              </View>
            ))}
          </View>
        </>,
      )}

      {section(
        <>
          {h2('Signature details', 'Small, repeatable pieces that make a page feel like ours without a logo.')}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 14 }}>
            <Panel style={{ flexGrow: 1, flexBasis: 280, maxWidth: 420 }}>
              <Text style={{ fontFamily: F.bodySemi, fontSize: 16, color: C.ink, marginBottom: 12 }}>The ribbon</Text>
              <Ribbon height={14} />
              <Text style={{ fontFamily: F.body, fontSize: 14, lineHeight: 20, color: C.muted, marginTop: 12 }}>A service-ribbon bar: Flag Blue ends, then red, brass and olive. Top edge of the results panel, cards that matter, and the share image. One per screen.</Text>
            </Panel>
            <Panel style={{ flexGrow: 1, flexBasis: 280, maxWidth: 420 }}>
              <Text style={{ fontFamily: F.bodySemi, fontSize: 16, color: C.ink, marginBottom: 16 }}>The star rule</Text>
              <StarRule color={K.brass} line={C.border} />
              <Text style={{ fontFamily: F.body, fontSize: 14, lineHeight: 20, color: C.muted, marginTop: 14 }}>A hairline with one brass star. Divides long guides into parts. Never more than one star.</Text>
            </Panel>
            <Panel style={{ flexGrow: 1, flexBasis: 280, maxWidth: 420 }}>
              <Text style={{ fontFamily: F.bodySemi, fontSize: 16, color: C.ink, marginBottom: 12 }}>The service stripe</Text>
              <View style={{ height: 8, flexDirection: 'row', borderRadius: 3, overflow: 'hidden', borderWidth: 1, borderColor: C.border }}>
                <View style={{ flex: 1, backgroundColor: K.navy }} /><View style={{ flex: 1, backgroundColor: '#FFFFFF' }} /><View style={{ flex: 1, backgroundColor: K.red }} />
              </View>
              <Text style={{ fontFamily: F.body, fontSize: 14, lineHeight: 20, color: C.muted, marginTop: 12 }}>Navy, white and red in thirds. A thin top edge on the header or footer, nowhere else.</Text>
            </Panel>
          </View>
        </>, true,
      )}

      {section(
        <>
          {h2('Type', 'One family, two widths, both open-licensed (SIL OFL). Already loaded on the site.')}
          <Panel style={{ marginTop: 14 }}>
            <MonoLabel>Archivo Expanded Bold · headlines and numbers</MonoLabel>
            <Text style={{ fontFamily: F.headBold, fontSize: 38, lineHeight: 44, letterSpacing: -1, color: C.ink, marginTop: 6 }}>You earned this.</Text>
            <Text style={{ fontFamily: F.num, fontSize: 56, lineHeight: 60, letterSpacing: -2, color: C.ink, marginTop: 4 }}>90<Text style={{ color: K.brassInk }}>%</Text></Text>
            <View style={{ height: 18 }} />
            <MonoLabel>Archivo Regular · reading text, 17px / 26px</MonoLabel>
            <Text style={{ fontFamily: F.body, fontSize: 17, lineHeight: 26, color: C.text, marginTop: 6, maxWidth: 640 }}>Plain words, short sentences. Say what the rule is, where it comes from, and what it means for your pay. No jargon without a one-line explanation next to it.</Text>
            <View style={{ height: 18 }} />
            <MonoLabel>Archivo Medium · labels, 12–14px, tabular figures</MonoLabel>
            <Text style={{ fontFamily: F.mono, fontSize: 14, color: C.muted, marginTop: 6, fontVariant: ['tabular-nums'] }}>LAST VERIFIED DEC 1, 2026 · 38 CFR 4.25</Text>
          </Panel>
        </>,
      )}

      {section(
        <>
          {h2('In use', 'How the pieces come together. Kit colours shown as fixed values, so this looks the same in dark mode.')}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginTop: 14, alignItems: 'flex-start' }}>
            <View style={{ flexGrow: 1, flexBasis: 300, maxWidth: 460, backgroundColor: K.navy, borderRadius: 20, overflow: 'hidden' }}>
              <Ribbon height={8} radius={0} />
              <View style={{ padding: 22 }}>
                <Text style={{ fontFamily: F.mono, fontSize: 13, color: K.signal }}>60% + 30% + 10%</Text>
                <Text style={{ fontFamily: F.num, fontSize: 84, lineHeight: 86, letterSpacing: -4, color: '#FFFFFF', marginTop: 4 }}>80<Text style={{ fontSize: 38, color: K.brass, letterSpacing: 0 }}>%</Text></Text>
                <Text style={{ fontFamily: F.body, fontSize: 14, color: '#C9D3E6' }}>Combined VA rating</Text>
                <View style={{ height: 1, backgroundColor: '#2B4170', marginVertical: 14 }} />
                <Text style={{ fontFamily: F.num, fontSize: 28, color: '#FFFFFF' }}>{money(ratesJson.rates['80'].base)}<Text style={{ fontFamily: F.body, fontSize: 14, color: '#C9D3E6' }}> /month</Text></Text>
                <View style={{ height: 8, borderRadius: 4, backgroundColor: '#0C1A33', marginTop: 14, overflow: 'hidden' }}>
                  <View style={{ width: '75%', height: '100%', backgroundColor: K.brass }} />
                </View>
                <Text style={{ fontFamily: F.body, fontSize: 13, color: '#C9D3E6', marginTop: 6 }}>Exact value 75 · 10 points from 90%</Text>
              </View>
            </View>
            <View style={{ flexGrow: 1, flexBasis: 300, maxWidth: 460, backgroundColor: K.parchment, borderRadius: 20, padding: 22, borderWidth: 1, borderColor: '#DAD3C3' }}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {pill('Sourced from 38 CFR', K.oliveSoft, K.olive)}
                {pill('Updated Dec 1, 2026', K.brassSoft, K.brassInk)}
                {pill('Built by a veteran', K.redSoft, K.red)}
              </View>
              <Text style={{ fontFamily: F.headBold, fontSize: 22, lineHeight: 28, color: K.navy, marginTop: 16 }}>Know your real rating in 30 seconds.</Text>
              <Text style={{ fontFamily: F.body, fontSize: 15, lineHeight: 22, color: K.ink, marginTop: 8 }}>Free, no sign-up, nothing saved. All the math runs on your phone.</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 16 }}>
                <View style={{ backgroundColor: K.blue, borderRadius: 999, paddingVertical: 12, paddingHorizontal: 20 }}><Text style={{ fontFamily: F.bodySemi, fontSize: 16, color: '#FFFFFF' }}>Calculate my rating</Text></View>
                <View style={{ borderWidth: 1.5, borderColor: K.navy, borderRadius: 999, paddingVertical: 11, paddingHorizontal: 20 }}><Text style={{ fontFamily: F.bodySemi, fontSize: 16, color: K.navy }}>See the pay chart</Text></View>
              </View>
              <View style={{ marginTop: 20 }}><StarRule color={K.brass} line="#DCD5C4" /></View>
              <Text style={{ fontFamily: F.mono, fontSize: 12, color: K.steel, marginTop: 12 }}>CHART SERIES ORDER</Text>
              <View style={{ flexDirection: 'row', gap: 6, marginTop: 6 }}>
                {[K.blue, K.brass, K.olive, K.red, K.signal, K.steel].map((c) => <View key={c} style={{ flex: 1, height: 22, borderRadius: 4, backgroundColor: c }} />)}
              </View>
            </View>
          </View>
        </>, true,
      )}

      {section(
        <>
          {h2('Rules', 'What keeps it professional instead of patriotic wallpaper.')}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 14 }}>
            {([
              ['Do', K.olive, [
                'Let navy and parchment do most of the work.',
                'Give each accent one meaning and keep it there.',
                'Pair every colour cue with words or an icon, never colour alone.',
                'Use brass for highlights on navy; use Brass Ink #7A5810 for brass-coloured text on light pages.',
              ]],
              ['Don’t', K.red, [
                'Don’t use red for buttons, or red with blue as big flag blocks. It reads as a claim-shark ad.',
                'Don’t put more than one ribbon or star rule on a screen.',
                'Don’t set body text in brass or signal blue on light backgrounds.',
                'Don’t use camo, eagles, or stock-photo flags.',
              ]],
            ] as const).map(([t, c, items]) => (
              <Panel key={t} style={{ flexGrow: 1, flexBasis: 300, maxWidth: 560, borderLeftWidth: 5, borderLeftColor: c }}>
                <Text style={{ fontFamily: F.headBold, fontSize: 18, color: C.ink }}>{t}</Text>
                {items.map((i) => <Text key={i} style={{ fontFamily: F.body, fontSize: 15, lineHeight: 22, color: C.text, marginTop: 8 }}>{`• ${i}`}</Text>)}
              </Panel>
            ))}
          </View>
          <View style={{ marginTop: 20, flexDirection: 'row' }}><Btn label="See the logo concepts" kind="outline" href="/logo" small /></View>
        </>,
      )}
    </View>
  );
}

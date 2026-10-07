// Test-site only: the logo concepts side by side, at full size, at real icon sizes, and in the header.
import { Text, View } from 'react-native';
import { CHEVRONS } from '@/components/LogoChevrons';
import { CONCEPTS, ConceptMark, type Concept } from '@/components/LogoConcepts';
import { FIFTY } from '@/components/LogoFifty';
import { MOUNTAIN } from '@/components/LogoMountain';
import { TRUST } from '@/components/LogoTrust';
import { Mark, MarkSolid } from '@/components/Mark';
import { BRAND } from '@/lib/theme';
import { Hero, MonoLabel, PageHead, Panel, PanelTitle, Wrap } from '@/components/ui';
import { SHOW_EXTRAS } from '@/lib/flags';
import { F } from '@/lib/theme';
import { useTheme } from '@/lib/themeContext';
import NotFound from './+not-found';

export default function Logo() {
  const { C } = useTheme();
  if (!SHOW_EXTRAS) return <NotFound />;
  const bigPanels = (list: Concept[], title: string, sub: string) => (
    <View style={{ backgroundColor: C.band, paddingVertical: 32 }}>
      <Wrap>
        <PanelTitle sub={sub}>{title}</PanelTitle>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20, marginTop: 16 }}>
          {list.map((c) => (
            <Panel key={c.key} style={{ flexGrow: 1, flexBasis: 280, maxWidth: 420 }}>
              <PanelTitle sub={c.idea}>{`${c.key} · ${c.name}`}</PanelTitle>
              <View style={{ alignItems: 'center', paddingVertical: 12 }}>
                <ConceptMark concept={c} size={180} bg={C.surface} />
              </View>
              <MonoLabel>Icon sizes: 64 · 32 · 16 px</MonoLabel>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 16, marginTop: 8, marginBottom: 18 }}>
                {[64, 32, 16].map((s) => <ConceptMark key={s} concept={c} size={s} bg={C.surface} />)}
              </View>
              <MonoLabel>In the header</MonoLabel>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8, marginBottom: 14 }}>
                <ConceptMark concept={c} size={34} bg={C.surface} />
                <Text style={{ fontFamily: F.bodySemi, fontSize: 18, letterSpacing: -0.2, color: C.ink, flexShrink: 1 }}>VA Disability Rating Tools</Text>
              </View>
              <Text style={{ fontFamily: F.body, fontSize: 15, lineHeight: 22, color: C.muted }}>{c.note}</Text>
            </Panel>
          ))}
        </View>
      </Wrap>
    </View>
  );
  const smallGrid = (list: Concept[], title: string, sub: string) => (
    <View style={{ paddingVertical: 32 }}>
      <Wrap>
        <PanelTitle sub={sub}>{title}</PanelTitle>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 16 }}>
          {list.map((c) => (
            <Panel key={c.key} style={{ flexGrow: 1, flexBasis: 170, maxWidth: 240 }}>
              <View style={{ alignItems: 'center', paddingVertical: 6 }}>
                <ConceptMark concept={c} size={96} bg={C.surface} />
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 12, marginVertical: 8 }}>
                {[32, 16].map((s) => <ConceptMark key={s} concept={c} size={s} bg={C.surface} />)}
              </View>
              <Text style={{ fontFamily: F.bodySemi, fontSize: 15, color: C.ink }}>{`${c.key}. ${c.name}`}</Text>
              <Text style={{ fontFamily: F.body, fontSize: 13, lineHeight: 18, color: C.muted, marginTop: 4 }}>{c.idea}</Text>
            </Panel>
          ))}
        </View>
      </Wrap>
    </View>
  );
  return (
    <View>
      <PageHead crumbs={[['Logo', '/logo']]} title="Logo concepts" description="Logo and brandmark concepts." noindex />
      <Hero eyebrow="Test site only" title="Logo concepts" lead="The Flag V, the original concept, is the official mark again. Its brand kit is first, then every concept explored on the way there." />
      <View style={{ paddingVertical: 32 }}>
        <Wrap>
          <PanelTitle sub="The Flag V: a V cut from a folded flag. The two blues are the two sides of the fold, the stars are the field. Everything on the site takes its colours from it.">Brand kit</PanelTitle>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20, marginTop: 16 }}>
            {([
              ['Full colour', 'Default. On white and light pages, and in dark mode.', C.surface, <Mark key="m" size={120} />],
              ['On dark', 'The same drawing holds on near-black.', '#09101F', <Mark key="m" size={120} />],
              ['One colour', 'Flag blue, stars cut out. For stamps, embroidery, print.', C.surface, <MarkSolid key="m" size={120} color={BRAND.blue} />],
              ['Reversed', 'White on the navy result panel and on photos. The far side drops to 70% so the fold still shows.', BRAND.navy, <MarkSolid key="m" size={120} color="#FFFFFF" fold={0.7} />],
            ] as const).map(([name, use, bg, mark]) => (
              <Panel key={name} style={{ flexGrow: 1, flexBasis: 220, maxWidth: 280 }}>
                <View style={{ backgroundColor: bg, borderRadius: 10, alignItems: 'center', paddingVertical: 20, marginBottom: 12 }}>{mark}</View>
                <Text style={{ fontFamily: F.bodySemi, fontSize: 16, color: C.ink }}>{name}</Text>
                <Text style={{ fontFamily: F.body, fontSize: 14, lineHeight: 20, color: C.muted, marginTop: 4 }}>{use}</Text>
              </Panel>
            ))}
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 20 }}>
            {[
              ['Flag blue', BRAND.blue, 'Brand. Primary buttons, selected keys, links.'],
              ['Navy', BRAND.navy, 'Headings and the result panel.'],
              ['Signal blue', BRAND.signal, 'Highlights on navy: the % sign, progress, totals.'],
              ['Fold blue', BRAND.fold, 'The lit side of the fold. In the mark only.'],
              ['Paper', '#F5F7FA', 'Page background.'],
            ].map(([name, hex, use]) => (
              <View key={name} style={{ flexGrow: 1, flexBasis: 180, maxWidth: 220 }}>
                <View style={{ height: 64, borderRadius: 10, backgroundColor: hex, borderWidth: 1, borderColor: C.line }} />
                <Text style={{ fontFamily: F.bodySemi, fontSize: 15, color: C.ink, marginTop: 8 }}>{name}</Text>
                <MonoLabel>{hex}</MonoLabel>
                <Text style={{ fontFamily: F.body, fontSize: 13, lineHeight: 18, color: C.muted, marginTop: 2 }}>{use}</Text>
              </View>
            ))}
          </View>
          <Panel style={{ marginTop: 20 }}>
            <PanelTitle>Using the mark</PanelTitle>
            {[
              'No tile or box behind it. It sits straight on the page.',
              'Smallest size: 16px on screen (the browser tab). Below 24px, keep it away from other small icons.',
              'Clear space: leave at least half the mark’s width empty on every side.',
              'Type: Archivo Expanded for headlines and numbers, Archivo for reading text.',
              'Keep the darker blue on the left. Don’t add red, swap the two blues, put it back on a tile, rotate or stretch the V, add shadows, or put it on a busy photo without the reversed version.',
            ].map((t) => (
              <View key={t} style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
                <Mark size={18} />
                <Text style={{ fontFamily: F.body, fontSize: 15, lineHeight: 22, color: C.text, flexShrink: 1 }}>{t}</Text>
              </View>
            ))}
          </Panel>
        </Wrap>
      </View>
      {bigPanels(CHEVRONS, 'Flag chevrons (new)', 'A separate idea, not part of the brand kit above: two rank chevrons cut from the flag. C1 puts the star field over the stripes; C2 is stars only.')}
      {bigPanels(MOUNTAIN, 'Mountain, simplified', 'Your pick from the 50 (#25 Summit Flag), stripped back: no snowcap, steeper 60° slopes, a bigger flag that survives at 16px.')}
      {smallGrid(TRUST, '50 trustworthy ideas (newest)', 'A calmer round in the site palette: steel blue and navy, gold and green only as small accents. The T numbers make it easy to pick favorites.')}
      {bigPanels(CONCEPTS, 'Earlier rounds', 'Six brandmark ideas (1–6), then the two folded-flag V favorites (A and A2).')}
      {smallGrid(FIFTY, '50 quick ideas (round 3)', 'Quick sketches across ratings, service, support, guides and flag shapes.')}
    </View>
  );
}

// Test-site only: the logo concepts side by side, at full size, at real icon sizes, and in the header.
import { Text, View } from 'react-native';
import { CONCEPTS, ConceptMark, type Concept } from '@/components/LogoConcepts';
import { FIFTY } from '@/components/LogoFifty';
import { MOUNTAIN } from '@/components/LogoMountain';
import { TRUST } from '@/components/LogoTrust';
import { setMarkPreview, useMarkPreview } from '@/components/Mark';
import { MARK_PREVIEWS } from '@/components/markPreviews';
import { Btn, Fine, Hero, MonoLabel, PageHead, Panel, PanelTitle, Wrap } from '@/components/ui';
import { SHOW_EXTRAS } from '@/lib/flags';
import { F } from '@/lib/theme';
import { useTheme } from '@/lib/themeContext';
import NotFound from './+not-found';

export default function Logo() {
  const { C } = useTheme();
  const preview = useMarkPreview();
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
      <Hero eyebrow="Test site only" title="Logo concepts" lead="Newest first: the simplified mountain, 50 calmer trust-first ideas (T1–T50), earlier rounds, then the first 50 quick ideas. Each mark is shown at real browser-tab sizes." />
      <View style={{ paddingTop: 28 }}>
        <Wrap>
          <Panel>
            <PanelTitle sub="Swap the header and footer mark to see a check option in place. A2 stays the official mark; this only changes your own browser on the test site.">Try a mark in the header</PanelTitle>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }} aria-label="Header mark">
              {([['', 'A2 · official'], ...Object.entries(MARK_PREVIEWS).map(([k, v]) => [k, v.label])] as [string, string][]).map(([k, label]) => (
                <Btn key={k || 'a2'} label={label} small kind={(preview ?? '') === k ? 'primary' : 'outline'} onPress={() => setMarkPreview(k || null)} />
              ))}
            </View>
            <Fine style={{ marginTop: 10 }}>The browser-tab icon stays A2. Pick A2 to switch back.</Fine>
          </Panel>
        </Wrap>
      </View>
      {bigPanels(MOUNTAIN, 'Mountain, simplified', 'Your pick from the 50 (#25 Summit Flag), stripped back: no snowcap, steeper 60° slopes, a bigger flag that survives at 16px.')}
      {smallGrid(TRUST, '50 trustworthy ideas (newest)', 'A calmer round in the site palette: steel blue and navy, gold and green only as small accents. The T numbers make it easy to pick favorites.')}
      {bigPanels(CONCEPTS, 'Earlier rounds', 'Six brandmark ideas (1–6), then the two folded-flag V favorites (A and A2).')}
      {smallGrid(FIFTY, '50 quick ideas (round 3)', 'Quick sketches across ratings, service, support, guides and flag shapes.')}
    </View>
  );
}

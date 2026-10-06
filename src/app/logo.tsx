// Test-site only: the logo concepts side by side, at full size, at real icon sizes, and in the header.
import { Text, View } from 'react-native';
import { CONCEPTS, ConceptMark } from '@/components/LogoConcepts';
import { FIFTY } from '@/components/LogoFifty';
import { Hero, MonoLabel, PageHead, Panel, PanelTitle, Wrap } from '@/components/ui';
import { SHOW_EXTRAS } from '@/lib/flags';
import { F } from '@/lib/theme';
import { useTheme } from '@/lib/themeContext';
import NotFound from './+not-found';

export default function Logo() {
  const { C } = useTheme();
  if (!SHOW_EXTRAS) return <NotFound />;
  return (
    <View>
      <PageHead crumbs={[['Logo', '/logo']]} title="Logo concepts" description="Logo and brandmark concepts." noindex />
      <Hero eyebrow="Test site only" title="Logo concepts" lead="Six brandmark ideas (1–6), the two folded-flag V favorites (A and A2), then 50 more quick ideas at the bottom. Each one is shown large and at real browser-tab sizes." />
      <View style={{ backgroundColor: C.band, paddingVertical: 32 }}>
        <Wrap style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20 }}>
          {CONCEPTS.map((c) => (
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
        </Wrap>
      </View>
      <View style={{ paddingVertical: 32 }}>
        <Wrap>
          <PanelTitle sub="Quick sketches across ratings, service, support, guides and flag shapes. Pick a few you like and I'll refine them.">50 more ideas</PanelTitle>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 16 }}>
            {FIFTY.map((c) => (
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
    </View>
  );
}

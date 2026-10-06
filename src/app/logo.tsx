// Test-site only: the logo concepts side by side, at full size, at real icon sizes, and in the header.
import { Text, View } from 'react-native';
import { CONCEPTS, ConceptMark } from '@/components/LogoConcepts';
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
      <PageHead crumbs={[['Logo', '/logo']]} title="Logo concepts" description="Folded-flag V logo concepts." noindex />
      <Hero eyebrow="Test site only" title="Logo concepts" lead="Takes on a folded star flag shaped like a V. A2 and A3 build on A. Each one is shown large, at real browser-tab sizes, and in the header." />
      <View style={{ backgroundColor: C.band, paddingVertical: 32 }}>
        <Wrap style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20 }}>
          {CONCEPTS.map((c) => (
            <Panel key={c.key} style={{ flexGrow: 1, flexBasis: 280, maxWidth: 420 }}>
              <PanelTitle sub={c.idea}>{`${c.key} · ${c.name}`}</PanelTitle>
              <View style={{ alignItems: 'center', paddingVertical: 12 }}>
                <ConceptMark concept={c} size={180} />
              </View>
              <MonoLabel>Icon sizes: 64 · 32 · 16 px</MonoLabel>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 16, marginTop: 8, marginBottom: 18 }}>
                {[64, 32, 16].map((s) => <ConceptMark key={s} concept={c} size={s} />)}
              </View>
              <MonoLabel>In the header</MonoLabel>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8, marginBottom: 14 }}>
                <ConceptMark concept={c} size={34} />
                <Text style={{ fontFamily: F.bodySemi, fontSize: 18, letterSpacing: -0.2, color: C.ink, flexShrink: 1 }}>VA Disability Rating Tools</Text>
              </View>
              <Text style={{ fontFamily: F.body, fontSize: 15, lineHeight: 22, color: C.muted }}>{c.note}</Text>
            </Panel>
          ))}
        </Wrap>
      </View>
    </View>
  );
}

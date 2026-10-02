// Next-rating finder: what new rating would get you to 70/80/90/100%?
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ProfileStrip } from '@/components/ProfileStrip';
import { Hero, Night, Pad, PadGrid, PageHead, Panel, PanelTitle, Track, Wrap } from '@/components/ui';
import { delta, money } from '@/lib/format';
import { F, type Palette } from '@/lib/theme';
import { useStyles, useTheme } from '@/lib/themeContext';
import { engine, useInputs } from '@/lib/site';

export default function NextRating() {
  const { C } = useTheme();
  const st = useStyles(makeStyles);
  const [target, setTarget] = useState<number | null>(null);
  const { ratings, family } = useInputs();
  const data = useMemo(() => engine.nextRating(ratings, family, target), [ratings, family, target]);

  return (
    <View>
      <PageHead title="Next Rating Finder: What Do I Need to Reach 70, 80, 90 or 100%?" description="See the smallest new VA rating that raises your combined rating to the next level, and what it would add to your monthly pay." />
      <Hero eyebrow="Next rating finder" title="What do I need to reach the next rating?" lead="Pick a target. We show the smallest new rating that gets you there and what it would pay." />
      <ProfileStrip summary={data.summary} />
      <Wrap style={{ paddingVertical: 28, gap: 20 }}>
        {(
          <>
            <Panel>
              <PanelTitle>What do I need to reach…</PanelTitle>
              <PadGrid cols={4}>
                {[70, 80, 90, 100].map((t) => <Pad key={t} label={`${t}%`} on={data.target === t} onPress={() => setTarget(t)} a11y={`Target ${t}%`} />)}
              </PadGrid>
            </Panel>
            <Night>
              <Text style={st.answer} aria-live="polite">{data.answer}</Text>
              <Text style={st.sub}>{data.sub}</Text>
              <Track wide pct={data.progress} />
            </Night>
            <Panel>
              <PanelTitle sub={`Highlighted rows reach ${data.target}%.`}>If you add a new condition rated…</PanelTitle>
              <ScrollView horizontal>
                <View style={{ minWidth: '100%' }}>
                  <View style={[st.tr, st.thead]}>
                    {['NEW', 'RATING', 'MONTHLY PAY', 'INCREASE'].map((h) => <Text key={h} style={[st.th, h === 'MONTHLY PAY' || h === 'INCREASE' ? st.wideCell : st.cell]}>{h}</Text>)}
                  </View>
                  {data.rows.map((r) => (
                    <View key={r.add} style={[st.tr, r.hit && st.hit]}>
                      <Text style={[st.cell, st.bold]}>{r.add}%</Text>
                      <Text style={[st.cell, st.bold]}>{r.rating}%</Text>
                      <Text style={[st.wideCell, st.mono]}>{money(r.monthly)}</Text>
                      <Text style={[st.wideCell, st.mono, { color: r.increase > 0 ? C.green : C.muted2 }]}>{r.increase > 0 ? delta(r.increase) : 'No change'}</Text>
                    </View>
                  ))}
                </View>
              </ScrollView>
            </Panel>
          </>
        )}
      </Wrap>
    </View>
  );
}

const makeStyles = (C: Palette) => StyleSheet.create({
  answer: { fontFamily: F.head, fontSize: 26, lineHeight: 32, color: C.white },
  sub: { fontFamily: F.mono, fontSize: 14, color: C.nightText, marginTop: 8 },
  tr: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: C.line, paddingVertical: 10, paddingHorizontal: 8 },
  thead: { borderBottomColor: C.border },
  hit: { backgroundColor: C.goldSoft },
  th: { fontFamily: F.monoSemi, fontSize: 12, letterSpacing: 0.8, color: C.muted2 },
  cell: { width: 80 },
  wideCell: { width: 140, flexGrow: 1 },
  bold: { fontFamily: F.headBold, fontSize: 17, color: C.ink },
  mono: { fontFamily: F.mono, fontSize: 15, color: C.text },
});

// What-if pay calculator: the dollar difference from a change in family or rating.
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ProfileStrip } from '@/components/ProfileStrip';
import { Hero, Pad, PadGrid, PageHead, Panel, PanelTitle, Wrap } from '@/components/ui';
import { delta } from '@/lib/format';
import { TENS } from '@/lib/profile';
import { F, R, type Palette } from '@/lib/theme';
import { useStyles, useTheme } from '@/lib/themeContext';
import { engine, useInputs } from '@/lib/site';

export default function WhatIf() {
  const { C } = useTheme();
  const st = useStyles(makeStyles);
  const [newRating, setNewRating] = useState(20);
  const { ratings, family } = useInputs();
  const data = useMemo(() => engine.whatIf(ratings, family, newRating), [ratings, family, newRating]);

  return (
    <View>
      <PageHead title="VA What-If Pay Calculator: Dependents, New Conditions, Rating Changes" description="See the dollar difference in monthly VA disability pay from a new dependent, a new condition, or a rating change." />
      <Hero eyebrow="What-if pay calculator" title="How much more would I get?" lead="The dollar difference from a new dependent, a new condition, or a rating change." />
      <ProfileStrip summary={data.summary} />
      <Wrap style={{ paddingVertical: 28, gap: 20 }}>
        <Panel>
          <PanelTitle sub="Pick a percentage. It’s included in the list below.">If a new condition is rated…</PanelTitle>
          <PadGrid cols={5} gap={8}>
            {TENS.map((v) => <Pad key={v} small label={`${v}%`} on={newRating === v} onPress={() => setNewRating(v)} a11y={`New condition rated ${v}%`} />)}
          </PadGrid>
        </Panel>
        {(
          <View style={st.grid} aria-live="polite">
            {data.cards.map((c) => {
              const color = c.monthly > 0 ? C.green : c.monthly < 0 ? C.red : C.muted2;
              return (
                <View key={c.title} style={[st.card, { borderLeftColor: color }]}>
                  <Text style={st.title}>{c.title}</Text>
                  <Text style={[st.month, { color }]}>{delta(c.monthly)}<Text style={st.unit}> /month</Text></Text>
                  <Text style={st.year}>{delta(c.yearly)} per year</Text>
                  <Text style={st.sub}>{c.sub}</Text>
                </View>
              );
            })}
          </View>
        )}
      </Wrap>
    </View>
  );
}

const makeStyles = (C: Palette) => StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  card: { flexGrow: 1, flexBasis: 280, backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderLeftWidth: 5, borderRadius: R, padding: 18, gap: 4 },
  title: { fontFamily: F.headBold, fontSize: 18, color: C.ink },
  month: { fontFamily: F.monoSemi, fontSize: 26, marginTop: 4 },
  unit: { fontFamily: F.body, fontSize: 14, color: C.muted2 },
  year: { fontFamily: F.mono, fontSize: 14, color: C.muted },
  sub: { fontFamily: F.body, fontSize: 15, color: C.muted2, marginTop: 4 },
});

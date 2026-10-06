// Combined ratings table: 38 CFR 4.25 Table I as a grid, with the cells for the visitor's own ratings highlighted.
import { useMemo, useRef } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useShell } from '@/components/Shell';
import { Faq, faqLd, type FaqItem } from '@/components/Faq';
import { Fine, Hero, PageHead, Panel, TextLink, Wrap } from '@/components/ui';
import { TABLE_COLS, TABLE_ROWS, tableCell, tablePath } from '@/engine/engine';
import { engine, useInputs } from '@/lib/site';
import { F, R_SM, shade, type Palette } from '@/lib/theme';
import { useStyles, useTheme } from '@/lib/themeContext';

const FAQ: FaqItem[] = [
  { q: 'How do I read the VA combined ratings table?', a: 'Find your highest rating in the left column and your next rating across the top. Where they meet is the combined value. Then find that number in the left column and combine it with your next rating, and so on. Round only the final number to the nearest 10.' },
  { q: 'What do 10% and 10% combine to?', a: '**19**, not 20. The table starts at 19 for that reason (the note at the top of the official table says “10 combined with 10 is 19”). 19 rounds to a 20% combined rating.' },
  { q: 'Why doesn’t 50% + 50% equal 100%?', a: 'The second 50% applies only to the 50% of you that is still “healthy”, so it adds 25, not 50. 50 and 50 combine to **75**, which rounds to 80%. [Why 50% + 50% isn’t 100%](/learn/why-50-plus-50-isnt-100).' },
  { q: 'Does VA round after every step?', a: 'Each step uses the whole number shown in the table, so the small roundings carry forward. The final number is rounded to the nearest 10 just once, at the end, with 5s rounding up (95 becomes 100%). Calculators that skip the table’s rounding can come out a few points different.' },
  { q: 'Where is the bilateral factor?', a: 'It’s not in this table. Ratings on both arms or both legs are combined first, then 10% of that value is added before going through the table. The [calculator](/) does this for you. [The bilateral factor explained](/learn/bilateral-factor-explained).' },
];

export default function CombinedRatingsTable() {
  const { C } = useTheme();
  const st = useStyles(makeStyles);
  const { ratings, family } = useInputs();
  const { headerH } = useShell();
  const headScroll = useRef<ScrollView>(null);
  const mine = useMemo(() => {
    if (ratings.length < 2) return null;
    const res = engine.calculate(ratings, family);
    if (res.bilateral) return { path: [], res };
    return { path: tablePath(ratings.map((r) => r.v)), res };
  }, [ratings, family]);
  const used = new Map((mine?.path ?? []).map((p, i) => [`${p.row}-${p.col}`, i + 1]));

  return (
    <View>
      <PageHead
        title="VA Combined Ratings Table (38 CFR 4.25 Table I)"
        description="The full VA combined ratings table from 38 CFR § 4.25. Look up what any two ratings combine to, like 10% and 10% = 19, or 50% and 50% = 75, then round to the nearest 10."
        crumbs={[['Combined ratings table', '/combined-ratings-table']]}
        jsonLd={faqLd(FAQ)}
      />
      <Hero eyebrow="38 CFR § 4.25 · Table I" title="VA combined ratings table" lead="The exact table VA uses to combine ratings. Highest rating on the left, next rating across the top." />
      <Wrap style={{ paddingVertical: 28, gap: 16 }}>
        <Panel>
          <Text style={st.h}>How to use it</Text>
          <Text style={st.p}>1. Find your highest rating (or your combined value so far) in the left column.</Text>
          <Text style={st.p}>2. Go across to your next rating. That cell is your new combined value.</Text>
          <Text style={st.p}>3. Repeat with each rating, highest to lowest. Round only the final number to the nearest 10 (5s round up).</Text>
          <Text style={[st.p, { marginTop: 6 }]}>
            Example: 70 and 50 meet at <Text style={st.b}>85</Text>. Row 85 and 30 meet at <Text style={st.b}>90</Text>. Final rating: 90%.
            10 and 10 combine to <Text style={st.b}>19</Text>, which is where the table starts.
          </Text>
        </Panel>

        {mine ? (
          <View style={st.you}>
            {mine.path.length ? (
              <Text style={st.youText}>
                Your ratings from the calculator are highlighted in gold, numbered in order. They combine to <Text style={st.b}>{mine.res.exact}</Text>, which rounds to <Text style={st.b}>{mine.res.combined}%</Text>.
              </Text>
            ) : (
              <Text style={st.youText}>
                Your ratings include the bilateral factor, which is added before the table is used, so they aren’t highlighted here. Your combined rating is <Text style={st.b}>{mine.res.combined}%</Text>. <TextLink href="/">See the steps in the calculator</TextLink>.
              </Text>
            )}
          </View>
        ) : (
          <Fine>Enter two or more ratings in the <TextLink href="/">calculator</TextLink> and the cells VA would use for you are highlighted here.</Fine>
        )}

        {/* The top row is its own strip, pinned under the site header while the table scrolls past (web).
            On narrow screens both strips scroll sideways together. No overflow:hidden on the panel: it would stop the pin. */}
        <Panel style={{ padding: 0 }}>
          <View role="table" aria-label="VA combined ratings table, 38 CFR 4.25 Table I">
            <View style={[st.headRow, Platform.OS === 'web' && ({ position: 'sticky', top: headerH, zIndex: 2 } as object)]} role="row">
              <Text style={st.corner} role="columnheader">So far</Text>
              <ScrollView ref={headScroll} horizontal scrollEnabled={false} showsHorizontalScrollIndicator={false} style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }}>
                <View style={[st.tr, { flexGrow: 1 }]}>
                  {TABLE_COLS.map((c) => <Text key={c} style={st.th} role="columnheader">+{c}%</Text>)}
                </View>
              </ScrollView>
            </View>
            <View style={st.body}>
              <View>
                {TABLE_ROWS.map((r) => (
                  <Text key={r} style={[st.rh, r % 2 === 0 && st.zebra]} role="rowheader">{r}</Text>
                ))}
              </View>
              <ScrollView horizontal style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }} scrollEventThrottle={16} onScroll={(e) => headScroll.current?.scrollTo({ x: e.nativeEvent.contentOffset.x, animated: false })}>
                <View style={{ flexGrow: 1 }}>
                  {TABLE_ROWS.map((r) => (
                    <View key={r} style={st.tr} role="row">
                      {TABLE_COLS.map((c) => {
                        const v = tableCell(r, c);
                        const n = used.get(`${r}-${c}`);
                        return (
                          <Text
                            key={c}
                            role="cell"
                            aria-label={`${r} combined with ${c} is ${v}${n ? `, your step ${n}` : ''}`}
                            style={[st.td, { backgroundColor: shade(C, (v - 27) / (99 - 27)) }, n ? st.hit : null]}
                          >
                            {n ? <Text style={st.step}>{n} </Text> : null}{v}
                          </Text>
                        );
                      })}
                    </View>
                  ))}
                </View>
              </ScrollView>
            </View>
          </View>
        </Panel>
        <Fine>
          Source: <TextLink href="https://www.ecfr.gov/current/title-38/chapter-I/part-4/subpart-A/section-4.25">38 CFR § 4.25, Table I</TextLink>. Checked cell for cell against the official table. Free estimate; not affiliated with the U.S. Department of Veterans Affairs. Your VA decision governs your benefits.
        </Fine>
      </Wrap>
      <Faq band title="VA combined ratings table: common questions" items={FAQ} />
    </View>
  );
}

const CELL = 64;
const ROW_H = 36;
const makeStyles = (C: Palette) => StyleSheet.create({
  h: { fontFamily: F.headBold, fontSize: 17, color: C.ink, marginBottom: 8 },
  p: { fontFamily: F.body, fontSize: 16, lineHeight: 24, color: C.text },
  b: { fontFamily: F.bodyBold },
  you: { backgroundColor: C.band, padding: 14, borderRadius: 12 },
  youText: { fontFamily: F.body, fontSize: 16, lineHeight: 24, color: C.text },
  tr: { flexDirection: 'row' },
  // Rounded like the panel: the panel itself can't clip (overflow:hidden would stop the header pinning).
  headRow: { flexDirection: 'row', backgroundColor: C.surface, borderTopLeftRadius: R_SM, borderTopRightRadius: R_SM, overflow: 'hidden', borderBottomWidth: 1, borderBottomColor: C.border },
  corner: { width: 72, height: ROW_H + 6, lineHeight: ROW_H + 6, textAlign: 'center', fontFamily: F.monoSemi, fontSize: 12, color: C.muted2, borderRightWidth: 1, borderRightColor: C.border },
  body: { flexDirection: 'row', borderBottomLeftRadius: R_SM, borderBottomRightRadius: R_SM, overflow: 'hidden' },
  th: { flex: 1, minWidth: CELL, height: ROW_H + 6, lineHeight: ROW_H + 6, textAlign: 'center', fontFamily: F.monoSemi, fontSize: 12, color: C.muted2, backgroundColor: C.surface },
  rh: { width: 72, height: ROW_H, lineHeight: ROW_H, textAlign: 'center', fontFamily: F.headBold, fontSize: 13, color: C.ink, backgroundColor: C.surface, borderRightWidth: 1, borderRightColor: C.border },
  zebra: { backgroundColor: C.band },
  td: { flex: 1, minWidth: CELL, height: ROW_H, lineHeight: ROW_H, textAlign: 'center', fontFamily: F.mono, fontSize: 15, color: C.text, borderBottomWidth: 1, borderBottomColor: C.surface },
  hit: { backgroundColor: C.brand, color: C.onBrand, fontFamily: F.monoSemi },
  step: { fontSize: 11, color: C.onBrand },
});

// Pay chart: every rating and family combination, colour-coded. Reads straight from rates.json via the API.
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Faq, faqLd, type FaqItem } from '@/components/Faq';
import { Hero, PageHead, Panel, TextLink, Wrap } from '@/components/ui';
import upcoming from '@/data/upcoming-rates.json';
import { money } from '@/lib/format';
import { engine, useMeta, useSummary } from '@/lib/site';
import { F, shade, type Palette } from '@/lib/theme';
import { useStyles, useTheme } from '@/lib/themeContext';

const NO_FAMILY = { married: false, aa: false, kids: 0, school: 0, parents: 0 };
const pays = (r: number, married = false) => money(engine.pay(r, { ...NO_FAMILY, married }).total);

// One question per rating people search for most ("how much is 70% VA disability").
function payFaq(year: number): FaqItem[] {
  return [
    ...[100, 90, 80, 70, 60, 50, 30].map((r) => ({
      q: `How much is ${r}% VA disability per month in ${year}?`,
      a: `**${pays(r)} a month** for a veteran alone, or ${pays(r, true)} with a spouse.`,
    })),
    { q: 'When do VA disability rates change?', a: 'Every December 1, when the cost-of-living adjustment takes effect. The new amounts show up in the payment you get at the start of January. [When VA rates change](/learn/when-va-rates-change).' },
    { q: 'Why don’t 10% and 20% ratings pay more for a family?', a: 'Dependent amounts only apply at a combined rating of 30% or higher.' },
  ];
}

export default function PayRates() {
  const { C } = useTheme();
  const st = useStyles(makeStyles);
  const meta = useMeta();
  const year = meta?.year ?? new Date().getFullYear();
  const data = engine.payChart();
  const summary = useSummary();
  const mine = summary.hasRatings ? summary.combined : null;

  return (
    <View>
      <PageHead
        title={`${year} VA Disability Pay Chart: Rates for Every Rating`}
        description={`The ${year} VA disability pay chart: monthly compensation for every rating from 10% to 100%, with a spouse, children and parents. Effective ${data.effectiveLabel}.`}
        crumbs={[[`${year} pay chart`, '/pay-rates']]}
        jsonLd={faqLd(payFaq(year))}
      />
      <Hero eyebrow={`${year} pay chart`} title={`${year} VA disability pay chart`} lead="Every rating and family combination." />
      <Wrap style={{ paddingVertical: 28, gap: 16 }}>
        {(
          <>
            <View style={st.meta}>
              <Text style={st.metaText}>
                <Text style={{ fontFamily: F.bodyBold }}>Last updated:</Text> {data.lastUpdatedLabel} · Rates effective {data.effectiveLabel} ({data.colaLabel})
              </Text>
              <View style={st.legend}>
                <Text style={st.legendText}>Lower pay</Text>
                <View style={st.legendBar}>
                  {[0, 0.25, 0.5, 0.75, 1].map((t) => <View key={t} style={{ flex: 1, backgroundColor: shade(C, t) }} />)}
                </View>
                <Text style={st.legendText}>Higher pay</Text>
              </View>
            </View>
            {upcoming.year > data.year ? (
              <Text style={st.next}>
                <Text style={{ fontFamily: F.bodyBold }}>{upcoming.year} rates are pending.</Text> See the{' '}
                <TextLink href={`/${upcoming.year}-va-disability-rates`}>estimated {upcoming.year} VA disability pay rates</TextLink> and when they take effect.
              </Text>
            ) : null}
            <Panel style={{ padding: 0, overflow: 'hidden' }}>
              <ScrollView horizontal>
                <View role="table" aria-label={`${data.year} VA disability monthly pay by rating and family`}>
                  <View style={st.tr} role="row">
                    <Text style={[st.th, st.first]} role="columnheader">Rating</Text>
                    {data.columns.map((c) => <Text key={c} style={st.th} role="columnheader">{c}</Text>)}
                  </View>
                  {data.rows.map((r) => (
                    <View key={r.rating} style={[st.tr, mine === r.rating && st.mine]} role="row">
                      <Text style={[st.rh, st.first]} role="rowheader">{r.rating}%{mine === r.rating ? <Text style={st.you}>{'  '}You</Text> : null}</Text>
                      {r.values.map((v, i) => (
                        <Text key={i} style={[st.td, { backgroundColor: shade(C, r.shade[i]) }]} role="cell">{money(v)}</Text>
                      ))}
                    </View>
                  ))}
                </View>
              </ScrollView>
            </Panel>
          </>
        )}
      </Wrap>
      <Faq band title={`${year} VA disability pay: common questions`} items={payFaq(year)} />
    </View>
  );
}

const CELL = 150;
const makeStyles = (C: Palette) => StyleSheet.create({
  meta: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  metaText: { fontFamily: F.body, fontSize: 15, color: C.muted, flexShrink: 1 },
  next: { fontFamily: F.body, fontSize: 16, lineHeight: 24, color: C.text, backgroundColor: C.goldSoft, borderRadius: 10, paddingVertical: 12, paddingHorizontal: 16 },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendText: { fontFamily: F.body, fontSize: 13, color: C.muted2 },
  legendBar: { flexDirection: 'row', width: 120, height: 10, borderRadius: 5, overflow: 'hidden' },
  tr: { flexDirection: 'row' },
  mine: { borderWidth: 2, borderColor: C.ink },
  you: { fontFamily: F.bodySemi, fontSize: 13, color: C.goldInk },
  th: { width: CELL, paddingVertical: 12, paddingHorizontal: 12, fontFamily: F.monoSemi, fontSize: 12, color: C.muted2, backgroundColor: C.surface, borderBottomWidth: 1, borderBottomColor: C.border },
  first: { width: 120 },
  rh: { paddingVertical: 12, paddingHorizontal: 12, fontFamily: F.headBold, fontSize: 15, color: C.ink, backgroundColor: C.surface, borderBottomWidth: 1, borderBottomColor: C.line },
  td: { width: CELL, paddingVertical: 12, paddingHorizontal: 12, fontFamily: F.mono, fontSize: 15, color: C.text, borderBottomWidth: 1, borderBottomColor: C.surface },
});

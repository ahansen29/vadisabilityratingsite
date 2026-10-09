// Pay chart: every rating and family combination, colour-coded. Reads straight from rates.json via the API.
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Faq, faqLd, type FaqItem } from '@/components/Faq';
import { Inline } from '@/components/Rich';
import { Fine, Hero, PageHead, Panel, TextLink, Wrap } from '@/components/ui';
import upcoming from '@/data/upcoming-rates.json';
import { money } from '@/lib/format';
import { engine, useMeta, useSummary } from '@/lib/site';
import { F, shade, type Palette } from '@/lib/theme';
import { useStyles, useTheme } from '@/lib/themeContext';

const NO_FAMILY = { married: false, aa: false, kids: 0, school: 0, parents: 0 };
const pays = (r: number, married = false) => money(engine.pay(r, { ...NO_FAMILY, married }).total);

const NEXT = upcoming.year > engine.data.year ? upcoming : null; // next year's rates, until rates.json rolls over

// Family add-ons by rating (30% and up), straight from rates.json.
const ADDED: [string, (r: number) => number | undefined][] = [
  ['Spouse', (r) => engine.data.rates[r].spouse],
  ['First child (with spouse)', (r) => engine.data.rates[r].childWithSpouse],
  ['First child (no spouse)', (r) => engine.data.rates[r].child],
  ['Each added child under 18', (r) => engine.data.rates[r].additionalChild],
  ['Each child 18–23 in school', (r) => engine.data.rates[r].schoolChild],
  ['Each dependent parent', (r) => engine.data.rates[r].parent],
  ['Spouse Aid & Attendance', (r) => engine.data.rates[r].spouseAA],
];
const ADDED_RATINGS = [30, 40, 50, 60, 70, 80, 90, 100];

// One question per rating people search for most ("how much is 70% VA disability"), plus the common follow-ups.
function payFaq(year: number): FaqItem[] {
  return [
    ...[100, 90, 80, 60, 50, 30].map((r) => ({
      q: `How much is ${r}% VA disability per month in ${year}?`,
      a: `**${pays(r)} a month** for a veteran alone, or ${pays(r, true)} with a spouse.`,
    })),
    { q: 'How much is 70% VA disability with a spouse?', a: `**${pays(70, true)} a month** in ${year} (${pays(70)} for the veteran plus ${money(engine.data.rates[70].spouse ?? 0)} for a spouse). A first child adds ${money(engine.data.rates[70].childWithSpouse ?? 0)} and each added child under 18 adds ${money(engine.data.rates[70].additionalChild ?? 0)}.` },
    { q: 'When do VA disability rates change?', a: 'Every December 1, when the cost-of-living adjustment takes effect. The new amounts show up in the payment you get at the start of January. [When VA rates change](/learn/when-va-rates-change).' },
    { q: 'Do dependents increase VA disability pay at every rating?', a: 'No. Dependent amounts only apply at a combined rating of **30% or higher**. At 10% and 20%, everyone gets the same amount whether or not they have a family.' },
    { q: 'Is VA disability pay taxable?', a: 'No. VA disability compensation is not taxable income: you don’t report it on your federal tax return, and states don’t tax it either.' },
    ...(NEXT ? [{
      q: `When will ${NEXT.year} VA disability rates be released?`,
      a: `The cost-of-living increase is announced ${NEXT.colaAnnounceLabel}, VA usually posts its official table in late November or early December, and the new rates take effect ${NEXT.effectiveLabel}. The first payment at the new rates arrives around ${NEXT.firstPaymentLabel}. [Estimated ${NEXT.year} VA disability rates](/${NEXT.year}-va-disability-rates).`,
    }] : []),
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
        title={`VA Disability Pay Chart ${year}${NEXT ? ` (${NEXT.year} Rates Coming)` : ''}: Monthly Compensation by Rating`}
        description={`VA Disability Pay Chart ${year}: monthly compensation rates for every rating from 10% to 100%, with a spouse, children and parents. Effective ${data.effectiveLabel}.${NEXT ? ` ${NEXT.year} rates take effect ${NEXT.effectiveLabel}.` : ''}`}
        crumbs={[[`${year} pay chart`, '/pay-rates']]}
        jsonLd={faqLd(payFaq(year))}
      />
      <Hero eyebrow={`${year} pay chart`} title={`${year} VA disability pay chart`} lead="Every rating and family combination." />
      <Wrap style={{ paddingVertical: 28, gap: 16 }}>
        {(
          <>
            <Text style={st.intro}>
              This VA disability pay chart (also called the VA compensation rate table) shows monthly payments for every rating from 10% to 100%, with and without dependents. In {year}, a veteran alone gets <Text style={st.b}>{pays(10)}</Text> a month at 10%, <Text style={st.b}>{pays(50)}</Text> at 50% and <Text style={st.b}>{pays(100)}</Text> at 100%. These VA disability compensation rates took effect {data.effectiveLabel} and match VA’s official rate tables. Looking for a military disability pay chart? These are the VA amounts paid to veterans of every branch; military disability retirement pay from your service branch is figured separately.
            </Text>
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
            <Text style={st.h2} role="heading" aria-level={2}>VA disability pay chart with dependents</Text>
            <Text style={st.body}>
              Monthly pay for common family setups. With a spouse at 70%, the total is {pays(70, true)}. Dependents only change the amount at 30% and above.
            </Text>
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

            <Text style={[st.h2, st.gap]} role="heading" aria-level={2}>Added amounts for each child and spouse</Text>
            <Text style={st.body}>
              For a family not shown above, start with the rating’s amount for a veteran alone and add these monthly amounts. For example, 50% with a spouse and two children under 18: {pays(50)} + {money(engine.data.rates[50].spouse ?? 0)} + {money(engine.data.rates[50].childWithSpouse ?? 0)} + {money(engine.data.rates[50].additionalChild ?? 0)} = {money(engine.pay(50, { ...NO_FAMILY, married: true, kids: 2 }).total)}.
            </Text>
            <Panel style={{ padding: 0, overflow: 'hidden' }}>
              <ScrollView horizontal>
                <View role="table" aria-label={`${data.year} VA disability added monthly amounts for dependents by rating`}>
                  <View style={st.tr} role="row">
                    <Text style={[st.th, st.first]} role="columnheader">Rating</Text>
                    {ADDED.map(([l]) => <Text key={l} style={st.th} role="columnheader">{l}</Text>)}
                  </View>
                  {ADDED_RATINGS.map((r) => (
                    <View key={r} style={st.tr} role="row">
                      <Text style={[st.rh, st.first]} role="rowheader">{r}%</Text>
                      {ADDED.map(([l, f]) => <Text key={l} style={[st.td, st.plain]} role="cell">{money(f(r) ?? 0)}</Text>)}
                    </View>
                  ))}
                </View>
              </ScrollView>
            </Panel>
            <Fine style={{ marginTop: 0 }}>
              Source: <TextLink href={engine.data.source}>VA.gov compensation rates</TextLink>. 10% and 20% ratings have no added amounts for dependents.
            </Fine>

            <Text style={[st.h2, st.gap]} role="heading" aria-level={2}>How VA compensation rates change each year</Text>
            <Text style={st.body}>
              <Inline text={`Every year VA disability pay rises by the same cost-of-living adjustment (COLA) as Social Security. The ${year} rates include a ${data.colaLabel}. The increase is announced in October, takes effect December 1, and first shows up in the payment that arrives around the start of January.${NEXT ? ` See the [estimated ${NEXT.year} VA disability rates](/${NEXT.year}-va-disability-rates) and when they take effect.` : ''} [When VA rates change](/learn/when-va-rates-change).`} />
            </Text>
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
  intro: { fontFamily: F.body, fontSize: 18, lineHeight: 28, color: C.text, maxWidth: 760 },
  b: { fontFamily: F.bodyBold, color: C.ink },
  h2: { fontFamily: F.head, fontSize: 21, lineHeight: 26, letterSpacing: -0.4, color: C.ink },
  gap: { marginTop: 16 },
  body: { fontFamily: F.body, fontSize: 16, lineHeight: 24, color: C.muted, maxWidth: 760 },
  plain: { borderBottomColor: C.line, fontVariant: ['tabular-nums'] },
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

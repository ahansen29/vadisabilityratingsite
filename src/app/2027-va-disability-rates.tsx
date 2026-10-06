// Next year's pay rates, live before VA publishes them. Driven by upcoming-rates.json:
//   estimate  - COLA not announced yet: current rates x the forecast COLA
//   cola      - COLA announced, VA table not out: current rates x the real COLA
//   official  - rates.json has been rolled to this year: VA's own numbers, nothing estimated
// The address stays the same through all three, so the page keeps whatever ranking it earns.
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { CardLinks } from '@/components/CardLinks';
import { Faq, faqLd, type FaqItem } from '@/components/Faq';
import { Icon } from '@/components/Icon';
import { Fine, Hero, PageHead, Panel, TextLink, Wrap } from '@/components/ui';
import upcoming from '@/data/upcoming-rates.json';
import { delta, money } from '@/lib/format';
import { engine, meta, useInputs, useSummary } from '@/lib/site';
import { F, PILL, R_SM, type Palette } from '@/lib/theme';
import { useStyles, useTheme } from '@/lib/themeContext';
import type { Family } from '@/engine/engine';

const YEAR = upcoming.year;
const PREV = YEAR - 1;
const STATUS: 'estimate' | 'cola' | 'official' = meta.year >= YEAR ? 'official' : upcoming.colaAnnounced ? 'cola' : 'estimate';
const COLA = upcoming.colaPct;
const TENS = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
const ALONE: Family = { married: false, aa: false, kids: 0, school: 0, parents: 0 };
const SPOUSE: Family = { ...ALONE, married: true };

const cents = (n: number) => Math.round(n * 100) / 100;
// Before the official table, next year = this year's amounts x the COLA (VA applies the same COLA to every amount).
const prevPay = (r: number, f: Family) => cents(STATUS === 'official' ? engine.rateFor(PREV, r, f) : engine.pay(r, f).total);
const nextPay = (r: number, f: Family) => cents(STATUS === 'official' ? engine.pay(r, f).total : engine.pay(r, f).total * (1 + COLA / 100));

const colaText = STATUS === 'estimate' ? `the ${COLA}% COLA forecast` : `the ${COLA}% cost-of-living increase`;

const STATUS_COPY = {
  estimate: {
    tag: 'Pending',
    title: `Official ${YEAR} rates aren’t out yet`,
    body: `The ${YEAR} amounts below are estimates: the ${PREV} rates raised by ${upcoming.colaForecastSource ? `${COLA}% (${upcoming.colaForecastSource})` : `${COLA}%`}. The real cost-of-living increase is announced ${upcoming.colaAnnounceLabel}. We’ll update this page that day, and again when VA publishes its official table.`,
  },
  cola: {
    tag: 'COLA confirmed',
    title: `${YEAR} increase confirmed: ${COLA}%`,
    body: `The ${YEAR} cost-of-living increase is ${COLA}%. VA hasn’t published its official table yet, so the amounts below apply ${COLA}% to the ${PREV} rates. VA’s own numbers can differ by a few cents; we’ll swap them in as soon as they’re released.`,
  },
  official: {
    tag: 'Official',
    title: `Official ${YEAR} VA rates`,
    body: `These are VA’s published ${YEAR} compensation rates (${meta.colaLabel}), effective ${meta.effectiveLabel}.`,
  },
}[STATUS];

const STEPS: { label: string; when: string; done: boolean }[] = [
  { label: 'Cost-of-living increase (COLA) announced', when: upcoming.colaAnnounceLabel, done: STATUS !== 'estimate' },
  { label: `VA publishes the official ${YEAR} pay table`, when: 'Late November (usually)', done: STATUS === 'official' },
  { label: 'New rates take effect', when: upcoming.effectiveLabel, done: STATUS === 'official' },
  { label: 'First payment at the new rate', when: `${upcoming.firstPaymentLabel} (January 1 is a holiday)`, done: false },
];

function faq(): FaqItem[] {
  const pending = STATUS === 'official' ? '' : ' This is an estimate until VA publishes the official table.';
  return [
    ...[100, 90, 70, 50, 30].map((r) => ({
      q: `How much will ${r}% VA disability pay in ${YEAR}?`,
      a: `About **${money(nextPay(r, ALONE))} a month** for a veteran alone (${delta(nextPay(r, ALONE) - prevPay(r, ALONE))} from ${PREV}), or ${money(nextPay(r, SPOUSE))} with a spouse.${pending}`,
    })),
    {
      q: `When will the ${YEAR} VA disability rates be released?`,
      a: `The cost-of-living increase is announced ${upcoming.colaAnnounceLabel}, together with Social Security’s. VA then publishes its full table, usually in late November. The new rates take effect ${upcoming.effectiveLabel}.`,
    },
    {
      q: `When will I see the ${YEAR} increase in my VA payment?`,
      a: `In the payment for December ${PREV}. VA pays on the first of the next month, and since January 1 is a holiday, that payment normally arrives **${upcoming.firstPaymentLabel}**. You don’t need to do anything; the increase is automatic.`,
    },
    {
      q: `How much is the ${YEAR} VA COLA?`,
      a: STATUS === 'estimate'
        ? `Not announced yet. Forecasts put it around **${COLA}%**. It’s announced ${upcoming.colaAnnounceLabel} and VA uses the same percentage as Social Security.`
        : `**${COLA}%**, the same increase Social Security gets. It applies to every rating and dependent amount.`,
    },
    {
      q: 'How is the VA cost-of-living increase calculated?',
      a: `Social Security averages the CPI-W inflation index for July, August and September and compares it with the same months a year earlier. The percent increase is the COLA, and Congress gives VA disability the same percentage each year.`,
    },
  ];
}

export default function UpcomingRates() {
  const { C } = useTheme();
  const st = useStyles(makeStyles);
  const summary = useSummary();
  const { family } = useInputs();
  const mine = summary.hasRatings ? summary.combined : null;
  const items = faq();
  const title = `${YEAR} VA Disability Pay Rates${STATUS === 'official' ? '' : ' (Estimated)'}`;

  return (
    <View>
      <PageHead
        title={title}
        description={STATUS === 'official'
          ? `Official ${YEAR} VA disability pay rates for every rating from 10% to 100%, with the raise from ${PREV}. Effective ${meta.effectiveLabel}.`
          : `${YEAR} VA disability pay rates, estimated with ${colaText}, for every rating from 10% to 100%. Official rates pending; updated the day VA releases them.`}
        crumbs={[[`${YEAR} pay rates`, `/${YEAR}-va-disability-rates`]]}
        jsonLd={faqLd(items)}
      />
      <Hero
        eyebrow={`${YEAR} rates · ${STATUS_COPY.tag}`}
        title={`${YEAR} VA disability pay rates`}
        lead={STATUS === 'official'
          ? `VA’s official ${YEAR} amounts for every rating, and how much more you get than in ${PREV}.`
          : `What every rating should pay in ${YEAR}, before VA releases the table. Updated the day official numbers come out.`}
      />
      <Wrap style={{ paddingVertical: 28, gap: 16 }}>
        <View style={[st.status, STATUS === 'official' && st.statusDone]} role="status">
          <Text style={[st.pill, STATUS === 'official' && st.pillDone]}>{STATUS_COPY.tag}</Text>
          <Text style={st.statusTitle}>{STATUS_COPY.title}</Text>
          <Text style={st.statusBody}>{STATUS_COPY.body}</Text>
          <Text style={st.updated}>Page last updated {STATUS === 'official' ? meta.lastUpdatedLabel : upcoming.lastUpdatedLabel}</Text>
        </View>

        {mine ? (
          <Panel>
            <Text style={st.youTitle}>Your {mine}% rating, with your family</Text>
            <Text style={st.youNums}>
              {money(prevPay(mine, family))} <Text style={st.youArrow}>→</Text> {money(nextPay(mine, family))}
              <Text style={st.youGain}>{'  '}{delta(nextPay(mine, family) - prevPay(mine, family))}/mo</Text>
            </Text>
            <Text style={st.body}>
              That’s {delta((nextPay(mine, family) - prevPay(mine, family)) * 12)} a year{STATUS === 'official' ? '' : ' (estimated)'}. From the ratings and family you entered in the <TextLink href="/">calculator</TextLink>.
            </Text>
          </Panel>
        ) : null}

        <Panel style={{ padding: 0, overflow: 'hidden' }}>
          <ScrollView horizontal>
            <View role="table" aria-label={`${YEAR} VA disability monthly pay${STATUS === 'official' ? '' : ' (estimated)'} compared with ${PREV}`}>
              <View style={st.tr} role="row">
                <Text style={[st.th, st.first]} role="columnheader">Rating</Text>
                <Text style={st.th} role="columnheader">{PREV} alone</Text>
                <Text style={[st.th, st.hl]} role="columnheader">{YEAR} alone{STATUS === 'official' ? '' : ' (est.)'}</Text>
                <Text style={st.th} role="columnheader">Raise / month</Text>
                <Text style={st.th} role="columnheader">{YEAR} with spouse{STATUS === 'official' ? '' : ' (est.)'}</Text>
              </View>
              {TENS.map((r) => (
                <View key={r} style={[st.tr, mine === r && st.mine]} role="row">
                  <Text style={[st.rh, st.first]} role="rowheader">{r}%{mine === r ? <Text style={st.you}>{'  '}You</Text> : null}</Text>
                  <Text style={st.td} role="cell">{money(prevPay(r, ALONE))}</Text>
                  <Text style={[st.td, st.hl, st.strong]} role="cell">{money(nextPay(r, ALONE))}</Text>
                  <Text style={[st.td, { color: C.green }]} role="cell">{delta(nextPay(r, ALONE) - prevPay(r, ALONE))}</Text>
                  <Text style={st.td} role="cell">{money(nextPay(r, SPOUSE))}</Text>
                </View>
              ))}
            </View>
          </ScrollView>
        </Panel>
        <Fine style={{ marginTop: 0 }}>
          {STATUS === 'official'
            ? <>Source: <TextLink href={engine.data.source}>VA.gov compensation rates</TextLink>. </>
            : <>Estimates only: {PREV} rates from <TextLink href={engine.data.source}>VA.gov</TextLink> × {colaText}, rounded to the cent. VA’s official table may differ slightly. </>}
          Dependent amounts start at 30%. Free estimate; not affiliated with the U.S. Department of Veterans Affairs.
        </Fine>

        <Panel>
          <Text style={st.h2} role="heading" aria-level={2}>{YEAR} release timeline</Text>
          <View style={{ gap: 14, marginTop: 6 }}>
            {STEPS.map((s) => (
              <View key={s.label} style={st.step}>
                <View style={[st.dot, s.done && st.dotDone]}>
                  {s.done ? <Icon name="check" size={14} color={C.white} /> : null}
                </View>
                <View style={{ flexShrink: 1 }}>
                  <Text style={st.stepLabel}>{s.label}{s.done ? '' : ' · pending'}</Text>
                  <Text style={st.stepWhen}>{s.when}</Text>
                </View>
              </View>
            ))}
          </View>
        </Panel>

        <Panel>
          <Text style={st.h2} role="heading" aria-level={2}>How the COLA is calculated</Text>
          <View style={{ gap: 10, marginTop: 10, maxWidth: 760 }}>
            <Text style={st.body}>
              <Text style={st.b}>1. Measure prices.</Text> The Bureau of Labor Statistics tracks the Consumer Price Index for Urban Wage Earners and Clerical Workers (CPI-W) every month.
            </Text>
            <Text style={st.body}>
              <Text style={st.b}>2. Average July, August and September.</Text> Social Security takes the average CPI-W for those three months of {PREV}.
            </Text>
            <Text style={st.body}>
              <Text style={st.b}>3. Compare with last year.</Text> That average is compared with the same three months of {PREV - 1}. The percent increase, rounded to one decimal, is the COLA. If prices didn’t rise, there’s no increase (pay never goes down).
            </Text>
            <Text style={st.body}>
              <Text style={st.b}>4. VA matches it.</Text> Each year Congress passes a Veterans’ Compensation COLA Act that gives VA disability the same percentage as Social Security. It applies to every rating and every dependent amount.
            </Text>
            <Text style={st.body}>
              <Text style={st.b}>Example:</Text> the {meta.year} increase was {meta.colaLabel.replace(/ cost-of-living increase$/, '')}. 100% alone went from {money(engine.rateFor(meta.year - 1, 100, ALONE))} to {money(engine.pay(100, ALONE).total)} ({money(engine.rateFor(meta.year - 1, 100, ALONE))} × {(1 + parseFloat(meta.colaLabel) / 100).toFixed(3)}).
            </Text>
          </View>
        </Panel>

        <CardLinks cards={[
          { href: '/pay-rates', title: `${meta.year} pay chart`, sub: 'Today’s official rates for every rating and family.', cta: 'Open the chart' },
          { href: '/', title: 'Your exact pay', sub: 'Combine your ratings and add your family.', cta: 'Open the calculator' },
          { href: '/learn/when-va-rates-change', title: 'When rates change', sub: 'How the yearly COLA works.', cta: 'Read the guide' },
        ]} />
      </Wrap>
      <Faq band title={`${YEAR} VA disability pay: common questions`} items={items} />
    </View>
  );
}

const CELL = 160;
const makeStyles = (C: Palette) => StyleSheet.create({
  status: { backgroundColor: C.goldSoft, borderRadius: R_SM, padding: 22, gap: 8 },
  statusDone: { backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  pill: { alignSelf: 'flex-start', fontFamily: F.monoSemi, fontSize: 13, letterSpacing: 0.4, textTransform: 'uppercase', color: C.goldInk, borderWidth: 1, borderColor: C.goldInk, borderRadius: PILL, paddingVertical: 3, paddingHorizontal: 10, overflow: 'hidden' },
  pillDone: { color: C.green, borderColor: C.green },
  statusTitle: { fontFamily: F.head, fontSize: 21, lineHeight: 27, letterSpacing: -0.4, color: C.ink },
  statusBody: { fontFamily: F.body, fontSize: 17, lineHeight: 26, color: C.text, maxWidth: 760 },
  updated: { fontFamily: F.mono, fontSize: 14, color: C.muted2 },
  youTitle: { fontFamily: F.bodySemi, fontSize: 16, color: C.muted },
  youNums: { fontFamily: F.num, fontSize: 28, lineHeight: 36, color: C.ink, fontVariant: ['tabular-nums'], marginVertical: 6 },
  youArrow: { color: C.muted2 },
  youGain: { fontFamily: F.bodySemi, fontSize: 18, color: C.green },
  body: { fontFamily: F.body, fontSize: 16, lineHeight: 24, color: C.muted },
  b: { fontFamily: F.bodySemi, color: C.ink },
  h2: { fontFamily: F.head, fontSize: 21, lineHeight: 26, letterSpacing: -0.4, color: C.ink },
  step: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  dot: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: C.border, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  dotDone: { backgroundColor: C.green, borderColor: C.green },
  stepLabel: { fontFamily: F.bodySemi, fontSize: 17, lineHeight: 24, color: C.ink },
  stepWhen: { fontFamily: F.body, fontSize: 15, lineHeight: 22, color: C.muted },
  tr: { flexDirection: 'row' },
  mine: { borderWidth: 2, borderColor: C.ink },
  you: { fontFamily: F.bodySemi, fontSize: 13, color: C.goldInk },
  th: { width: CELL, paddingVertical: 12, paddingHorizontal: 12, fontFamily: F.monoSemi, fontSize: 12, color: C.muted2, backgroundColor: C.surface, borderBottomWidth: 1, borderBottomColor: C.border },
  first: { width: 110 },
  hl: { backgroundColor: C.goldSoft },
  strong: { fontFamily: F.monoSemi, color: C.ink },
  rh: { paddingVertical: 12, paddingHorizontal: 12, fontFamily: F.headBold, fontSize: 15, color: C.ink, backgroundColor: C.surface, borderBottomWidth: 1, borderBottomColor: C.line },
  td: { width: CELL, paddingVertical: 12, paddingHorizontal: 12, fontFamily: F.mono, fontSize: 15, color: C.text, fontVariant: ['tabular-nums'], borderBottomWidth: 1, borderBottomColor: C.line },
});

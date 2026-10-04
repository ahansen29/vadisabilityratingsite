// Back pay estimator: one claim, from the month it was filed to the month a decision is expected,
// using each year's rates.
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Faq, faqLd, type FaqItem } from '@/components/Faq';
import { MonthPicker, monthName } from '@/components/MonthPicker';
import { ProfileStrip } from '@/components/ProfileStrip';
import { Fine, Hero, MonoLabel, PageHead, Panel, PanelTitle, Wrap } from '@/components/ui';
import { isMonth, money, thisMonth } from '@/lib/format';
import { engine, toolLd, useMeta, useSummary } from '@/lib/site';
import { TENS, useProfile } from '@/lib/profile';
import { F, R, WIDE, type Palette } from '@/lib/theme';
import { useViewportWidth } from '@/lib/device';
import { useStyles, useTheme } from '@/lib/themeContext';

// "2024-03" -> "2024-04"
function nextMonth(m: string) {
  const y = +m.slice(0, 4);
  const mo = +m.slice(5);
  return mo === 12 ? `${y + 1}-01` : `${y}-${String(mo + 1).padStart(2, '0')}`;
}

const BACK_PAY_FAQ: FaqItem[] = [
  { q: 'How is VA back pay calculated?', a: 'The VA pays the monthly rate for your rating for every month from your effective date until your decision, using the rate that was in effect each year. Payment generally starts the first day of the month after your effective date.' },
  { q: 'How far back does VA back pay go?', a: 'To your effective date. That’s usually the date the VA received your claim, or the date of your Intent to File if you filed a complete claim within a year. If you claimed within one year of leaving service, it can go back to the day after discharge.' },
  { q: 'When do VA disability rates change?', a: 'Every December 1, with the cost-of-living adjustment. This estimator uses each year’s rates for the months they cover. [When VA rates change](/learn/when-va-rates-change).' },
  { q: 'How long does it take to get VA back pay?', a: 'Back pay is usually deposited within a few weeks of the decision, but timing varies. Check your claim status on VA.gov.' },
];

export default function BackPay() {
  const { C } = useTheme();
  const st = useStyles(makeStyles);
  const { family } = useProfile();
  const meta = useMeta();
  const summary = useSummary();
  const width = useViewportWidth();
  const wide = width != null && width >= WIDE;
  const [filed, setFiled] = useState('');
  const [decision, setDecision] = useState(thisMonth());
  const [picked, setPicked] = useState<number | null>(null);
  const [open, setOpen] = useState(false);

  // Until the visitor picks one, use the combined rating from the Calculator.
  const fromCalc = summary.hasRatings && summary.combined >= 10 ? summary.combined : null;
  const rating = picked ?? fromCalc ?? 30;

  const data = useMemo(() => engine.backPay([{ from: isMonth(filed) ? filed : '', v: rating }], isMonth(decision) ? decision : '', family), [filed, rating, decision, family]);

  const earliest = meta?.earliestBackPayMonth ?? '2023-12';
  const now = thisMonth();
  // The decision can be expected up to the end of next year.
  const latestDecision = `${new Date().getFullYear() + 1}-12`;

  const onFiled = (m: string) => {
    setFiled(m);
    // A decision can't come before the claim; nudge it forward if needed.
    if (isMonth(decision) && decision <= m) setDecision(nextMonth(m));
  };

  return (
    <View>
      <PageHead
        title="VA Back Pay Calculator: Estimate Retroactive Pay by Month"
        description="Free VA back pay calculator. Estimate your retroactive VA disability pay from your effective date to your decision, month by month, using each year’s rates."
        crumbs={[['Back pay calculator', '/back-pay']]}
        jsonLd={[toolLd('VA Back Pay Calculator', '/back-pay', 'Estimate VA disability back pay month by month from the effective date, using each year’s VA rates.'), faqLd(BACK_PAY_FAQ)]}
      />
      <Hero eyebrow="Back pay estimator" title="What’s my back pay?" lead="From the month you filed your claim to the month you expect a decision, using each year’s rates." />
      <ProfileStrip summary={summary} />
      <Wrap style={[{ paddingVertical: 28, gap: 24 }, wide && { flexDirection: 'row', alignItems: 'flex-start' }]}>
        <Panel style={wide ? { flex: 1 } : undefined}>
          <PanelTitle sub="Three answers about your claim. Your family from the Calculator is used.">Your claim</PanelTitle>

          <View style={st.step}>
            <Text style={st.num}>1</Text>
            <View style={{ flex: 1 }}>
              <MonthPicker label="Month your claim was filed" value={filed} onChange={onFiled} min={earliest} max={now} />
            </View>
          </View>

          <View style={st.step}>
            <Text style={st.num}>2</Text>
            <View style={{ flex: 1 }}>
              <Text style={st.label}>Combined rating you expect</Text>
              <View style={st.chips} role="radiogroup" aria-label="Combined rating you expect">
                {TENS.map((v) => (
                  <Pressable key={v} onPress={() => setPicked(v)} role="radio" aria-checked={rating === v} style={[st.chip, rating === v && st.chipOn]}>
                    <Text style={[st.chipText, rating === v && { color: C.white }]}>{v}%</Text>
                  </Pressable>
                ))}
              </View>
              {picked == null && fromCalc ? <Text style={st.hint}>From your Calculator ratings.</Text> : null}
            </View>
          </View>

          <View style={[st.step, { marginBottom: 0 }]}>
            <Text style={st.num}>3</Text>
            <View style={{ flex: 1 }}>
              <MonthPicker label="Month you expect a decision" value={decision} onChange={setDecision} min={isMonth(filed) ? nextMonth(filed) : earliest} max={latestDecision} />
            </View>
          </View>

          <Fine>Back pay usually starts from the date the VA received your claim; payment begins the first day of the following month. Rates change every December 1, so each month uses the rates in force then. Earliest month supported: {monthName(earliest)}.</Fine>
        </Panel>

        <View style={[st.res, wide && { width: 380 }]} aria-label="Your estimate">
          <MonoLabel night>Estimated back pay</MonoLabel>
          {(
            <>
              <Text style={st.total} aria-live="polite">{money(data?.total ?? 0)}</Text>
              <Text style={st.sub}>{data?.message ?? ' '}</Text>
              {data?.byYear.map((y) => (
                <View key={y.year} style={st.line}>
                  <Text style={st.lineL}>{y.year} · {y.months} mo</Text>
                  <Text style={st.lineR}>{money(y.total)}</Text>
                </View>
              ))}
              {data && data.months.length > 0 ? (
                <View style={{ marginTop: 14, borderTopWidth: 1, borderTopColor: C.nightLine }}>
                  <Pressable onPress={() => setOpen((o) => !o)} style={st.howHead} role="button" aria-expanded={open}>
                    <Text style={st.howText}>Month-by-month breakdown</Text>
                    <Text style={[st.howText, { fontSize: 20 }]}>{open ? '−' : '+'}</Text>
                  </Pressable>
                  {open ? data.months.map((m) => (
                    <View key={m.label} style={st.line}>
                      <Text style={[st.lineL, { flex: 1 }]}>{m.label}</Text>
                      <Text style={[st.lineL, { width: 50 }]}>{m.rating}%</Text>
                      <Text style={st.lineR}>{money(m.amount)}</Text>
                    </View>
                  )) : null}
                </View>
              ) : null}
            </>
          )}
          <Fine night>Estimate only. Your actual back pay depends on the VA’s decision. Family amounts for earlier years are scaled from the current tables.</Fine>
        </View>
      </Wrap>
      <Faq band title="VA back pay: common questions" items={BACK_PAY_FAQ} />
    </View>
  );
}

const makeStyles = (C: Palette) => StyleSheet.create({
  step: { flexDirection: 'row', gap: 14, backgroundColor: C.row, borderRadius: 12, padding: 14, marginBottom: 12 },
  num: { width: 28, height: 28, borderRadius: 14, marginTop: 4, overflow: 'hidden', textAlign: 'center', lineHeight: 28, fontFamily: F.monoSemi, fontSize: 14, color: C.white, backgroundColor: C.sel },
  hint: { fontFamily: F.body, fontSize: 13, color: C.muted2, marginTop: 6 },
  label: { fontFamily: F.bodySemi, fontSize: 14, color: C.muted, marginBottom: 6, marginTop: 4 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { minWidth: 52, alignItems: 'center', paddingVertical: 7, paddingHorizontal: 8, borderRadius: 999, borderWidth: 1, borderColor: C.border, backgroundColor: C.surface },
  chipOn: { backgroundColor: C.sel, borderColor: C.sel },
  chipText: { fontFamily: F.headBold, fontSize: 13, color: C.ink },
  res: { backgroundColor: C.navy, borderRadius: R, padding: 24 },
  total: { fontFamily: F.head, fontSize: 37, letterSpacing: -1.2, color: C.gold, marginTop: 6 },
  sub: { fontFamily: F.mono, fontSize: 14, color: C.nightText, marginBottom: 12 },
  line: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: C.nightLine },
  lineL: { fontFamily: F.body, fontSize: 14, color: C.nightText2 },
  lineR: { fontFamily: F.mono, fontSize: 14, color: C.white },
  howHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
  howText: { fontFamily: F.bodySemi, fontSize: 15, color: C.sky },
});

// FIRE calculator (financial independence, retire early) that counts VA disability pay as lifelong,
// inflation-adjusted income, so it shrinks the portfolio you need.
import { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { Group, NumField, VaPayPick, num, useResultStyles, useVaPay } from '@/components/Extras';
import { Faq, faqLd, type FaqItem } from '@/components/Faq';
import { Fine, Hero, MonoLabel, PageHead, Panel, PanelTitle, Seg, Track, Wrap } from '@/components/ui';
import { fire, FIRE_MAX_YEARS } from '@/engine/growth';
import { useViewportWidth } from '@/lib/device';
import { money } from '@/lib/format';
import { toolLd } from '@/lib/site';
import { WIDE } from '@/lib/theme';
import { useTheme } from '@/lib/themeContext';

const FIRE_FAQ: FaqItem[] = [
  { q: 'What is FIRE?', a: 'Financial Independence, Retire Early. You save and invest until your investments can cover your spending, so work becomes optional. A common rule of thumb: you need about 25 times your yearly spending (a 4% withdrawal rate).' },
  { q: 'How does VA disability pay change my FIRE number?', a: 'VA disability pay is tax-free, paid for life for most ratings, and rises with inflation each December. Every dollar of it is a dollar your investments don’t have to cover. At a 4% withdrawal rate, each $1,000 a month of VA pay cuts the portfolio you need by $300,000.' },
  { q: 'Why does this use returns after inflation?', a: 'So every number is in today’s dollars. VA pay rises with inflation (COLA), so it can be compared directly with today’s spending. A 5% real return is roughly 7–8% before inflation.' },
  { q: 'Can my VA rating go down?', a: 'Most ratings can be re-examined, though ratings held 20 years or more are protected from reduction, and permanent and total (P&T) ratings are normally not re-examined. Plan with some margin if your rating isn’t protected.' },
];

const yrs = (y: number) => (y === 1 ? '1 year' : `${y} years`);

export default function Fire() {
  const { C } = useTheme();
  const rs = useResultStyles();
  const width = useViewportWidth();
  const wide = width != null && width >= WIDE;
  const va = useVaPay();
  const [spending, setSpending] = useState('60,000');
  const [current, setCurrent] = useState('50,000');
  const [monthly, setMonthly] = useState('1,000');
  const [age, setAge] = useState('35');
  const [ret, setRet] = useState('5');
  const [swr, setSwr] = useState(0.04);
  const [investVa, setInvestVa] = useState(false);

  const res = useMemo(
    () => fire({ spending: num(spending), current: num(current), monthly: num(monthly), vaMonthly: va.monthly, investVa, ret: num(ret) / 100, swr }),
    [spending, current, monthly, va.monthly, investVa, ret, swr],
  );
  const a = Math.round(num(age));
  const atAge = (y: number | null) => (y != null && a > 0 ? ` (age ${Math.ceil(a + y)})` : '');
  const when = (y: number | null) => (y == null ? `Not within ${FIRE_MAX_YEARS} years` : y === 0 ? 'Already there' : `${yrs(y)}${atAge(y)}`);

  return (
    <View>
      <PageHead
        title="FIRE Calculator for Veterans: VA Disability and Early Retirement"
        description="Free FIRE calculator that counts your tax-free VA disability pay. See how much less you need invested and how many years sooner you could be financially independent."
        crumbs={[['Extras', '/extras'], ['FIRE calculator', '/extras/fire']]}
        jsonLd={[toolLd('FIRE Calculator for Veterans', '/extras/fire', 'Financial independence calculator that counts VA disability pay as inflation-adjusted income.'), faqLd(FIRE_FAQ)]}
      />
      <Hero eyebrow="Extras · FIRE" title="When could I retire?" lead="Your VA pay is tax-free income for life that rises with inflation. See how much it cuts the amount you need invested to retire early." />
      <Wrap style={[{ paddingVertical: 28, gap: 24 }, wide && { flexDirection: 'row', alignItems: 'flex-start' }]}>
        <Panel style={wide ? { flex: 1 } : undefined}>
          <PanelTitle sub="All in today’s dollars. Nothing you enter is saved or sent anywhere.">Your numbers</PanelTitle>
          <VaPayPick va={va} />
          <NumField label="Yearly spending in retirement" prefix="$" value={spending} onChange={setSpending} hint="Everything you’d spend in a year, including housing and health care." />
          <NumField label="Invested today" prefix="$" value={current} onChange={setCurrent} hint="Retirement accounts, brokerage, savings meant for retirement." />
          <NumField label="You invest each month (not counting VA pay)" prefix="$" value={monthly} onChange={setMonthly} />
          <Group label="Also invest your VA pay every month?">
            <Seg label="Invest VA pay" options={[[false, 'No'], [true, `Yes, +${money(va.monthly)}`]]} value={investVa} onChange={setInvestVa} />
          </Group>
          <NumField label="Your age" value={age} onChange={setAge} />
          <NumField label="Yearly return after inflation" suffix="%" value={ret} onChange={setRet} hint="5% after inflation is a common middle-of-the-road guess for a stock-heavy mix." />
          <Group label="Withdrawal rate">
            <Seg label="Withdrawal rate" options={[[0.03, '3%'], [0.035, '3.5%'], [0.04, '4%']]} value={swr} onChange={setSwr} />
          </Group>
        </Panel>

        <View style={[rs.res, wide && { width: 380 }]} aria-label="Your FIRE estimate">
          <MonoLabel night>Your FIRE number</MonoLabel>
          <Text style={rs.big} aria-live="polite">{money(res.target)}</Text>
          <Text style={rs.sub}>
            {res.vaCover >= 1 ? 'Your VA pay covers all of that spending.' : `VA pay covers ${Math.round(res.vaCover * 100)}% of your spending.`}
          </Text>
          <Track pct={res.vaCover * 100} />
          <View style={{ marginTop: 14 }}>
            <View style={rs.line}><Text style={rs.lineL}>Needed without VA pay</Text><Text style={rs.lineR}>{money(res.targetWithout)}</Text></View>
            <View style={rs.line}><Text style={rs.lineL}>VA pay saves you</Text><Text style={[rs.lineR, { color: C.gold }]}>{money(res.targetWithout - res.target)}</Text></View>
            <View style={rs.line}><Text style={rs.lineL}>Time to FIRE</Text><Text style={rs.lineR}>{when(res.years)}</Text></View>
            <View style={rs.line}><Text style={rs.lineL}>Without VA pay</Text><Text style={rs.lineR}>{when(res.yearsWithout)}</Text></View>
          </View>
          <Fine night>Estimate only, not financial advice. Assumes steady returns, which real markets don’t give, and that your rating stays the same. VA pay keeps up with inflation through the yearly COLA.</Fine>
        </View>
      </Wrap>
      <Faq band title="FIRE with VA disability: common questions" items={FIRE_FAQ} />
    </View>
  );
}

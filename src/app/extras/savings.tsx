// High-yield savings calculator: deposit some or all of your VA pay every month and watch it grow.
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Group, NumField, VaPayPick, num, useResultStyles, useVaPay } from '@/components/Extras';
import { Faq, faqLd, type FaqItem } from '@/components/Faq';
import { Fine, Hero, MonoLabel, PageHead, Panel, PanelTitle, Seg, Wrap } from '@/components/ui';
import { savings } from '@/engine/growth';
import { useViewportWidth } from '@/lib/device';
import { money } from '@/lib/format';
import { toolLd } from '@/lib/site';
import { WIDE } from '@/lib/theme';
import { useTheme } from '@/lib/themeContext';

const SAVINGS_FAQ: FaqItem[] = [
  { q: 'What is a high-yield savings account (HYSA)?', a: 'A savings account, usually at an online bank, that pays much more interest than a typical branch savings account. Look for FDIC (bank) or NCUA (credit union) insurance. Rates change over time, so check the current APY before you open one.' },
  { q: 'Is interest on VA disability savings taxed?', a: 'VA disability pay itself is tax-free. Interest the account earns on it is usually taxable income, and the bank sends a 1099-INT. Ask a tax professional about your situation.' },
  { q: 'Do VA payments go up every year?', a: 'Usually. Each December 1 the VA applies the cost-of-living adjustment (COLA). The "yearly raise" option grows your deposit each year to model that. [When VA rates change](/learn/when-va-rates-change).' },
];

const YEARS: [number, string][] = [[1, '1'], [5, '5'], [10, '10'], [20, '20'], [30, '30']];
const SHARE: [number, string][] = [[1, 'All'], [0.5, 'Half'], [0.25, 'Quarter'], [0, 'Custom']];

export default function Savings() {
  const { C } = useTheme();
  const rs = useResultStyles();
  const width = useViewportWidth();
  const wide = width != null && width >= WIDE;
  const va = useVaPay();
  const [share, setShare] = useState(1);
  const [custom, setCustom] = useState('500');
  const [start, setStart] = useState('0');
  const [apy, setApy] = useState('4.0');
  const [years, setYears] = useState(10);
  const [raise, setRaise] = useState(0.025);
  const [open, setOpen] = useState(false);

  const monthly = share > 0 ? Math.round(va.monthly * share * 100) / 100 : num(custom);
  const res = useMemo(() => savings({ start: num(start), monthly, apy: num(apy) / 100, years, raise }), [start, monthly, apy, years, raise]);

  return (
    <View>
      <PageHead
        title="VA Disability Savings Calculator (High-Yield Savings)"
        description="Free calculator: see how much your VA disability pay grows in a high-yield savings account each month, with interest and yearly COLA raises."
        crumbs={[['Extras', '/extras'], ['Savings calculator', '/extras/savings']]}
        jsonLd={[toolLd('VA Disability Savings Calculator', '/extras/savings', 'See how VA disability pay deposited monthly grows in a high-yield savings account.'), faqLd(SAVINGS_FAQ)]}
      />
      <Hero eyebrow="Extras · Savings" title="What if I saved my VA pay?" lead="Put some or all of your VA payment into a high-yield savings account each month and see what it grows to." />
      <Wrap style={[{ paddingVertical: 28, gap: 24 }, wide && { flexDirection: 'row', alignItems: 'flex-start' }]}>
        <Panel style={wide ? { flex: 1 } : undefined}>
          <PanelTitle sub="Nothing you enter is saved or sent anywhere.">Your savings plan</PanelTitle>
          <VaPayPick va={va} />
          <Group label="How much of it to deposit each month">
            <Seg label="How much to deposit" options={SHARE} value={share} onChange={setShare} />
          </Group>
          {share === 0 ? <NumField label="Monthly deposit" prefix="$" value={custom} onChange={setCustom} /> : null}
          <NumField label="Already in savings" prefix="$" value={start} onChange={setStart} />
          <NumField label="Interest rate (APY)" suffix="%" value={apy} onChange={setApy} hint="Many high-yield accounts pay around 3.5 to 4.5% right now. Rates change; check your bank." />
          <Group label="Years">
            <Seg label="Years" options={YEARS} value={years} onChange={setYears} />
          </Group>
          <Group label="Yearly raise in your deposit">
            <Seg label="Yearly raise" options={[[0, 'None'], [0.025, '+2.5% COLA']]} value={raise} onChange={setRaise} />
          </Group>
        </Panel>

        <View style={[rs.res, wide && { width: 380 }]} aria-label="Your savings">
          <MonoLabel night>Balance after {years} {years === 1 ? 'year' : 'years'}</MonoLabel>
          <Text style={rs.big} aria-live="polite">{money(res.balance)}</Text>
          <Text style={rs.sub}>Depositing {money(monthly)}/month{raise ? ', rising 2.5% a year' : ''}</Text>
          <View style={rs.line}><Text style={rs.lineL}>You put in</Text><Text style={rs.lineR}>{money(res.deposited)}</Text></View>
          <View style={rs.line}><Text style={rs.lineL}>Interest earned</Text><Text style={[rs.lineR, { color: C.gold }]}>{money(res.interest)}</Text></View>
          {res.rows.length > 1 ? (
            <View style={{ marginTop: 14 }}>
              <Pressable onPress={() => setOpen((o) => !o)} style={rs.howHead} role="button" aria-expanded={open}>
                <Text style={rs.howText}>Year-by-year balance</Text>
                <Text style={[rs.howText, { fontSize: 20 }]}>{open ? '−' : '+'}</Text>
              </Pressable>
              {open ? res.rows.map((r) => (
                <View key={r.year} style={rs.line}>
                  <Text style={rs.lineL}>Year {r.year}</Text>
                  <Text style={rs.lineR}>{money(r.balance)}</Text>
                </View>
              )) : null}
            </View>
          ) : null}
          <Fine night>Estimate only. Interest compounds monthly from the APY and deposits land at the end of each month. Real rates change, and interest is usually taxable.</Fine>
        </View>
      </Wrap>
      <Faq band title="Saving VA pay: common questions" items={SAVINGS_FAQ} />
    </View>
  );
}

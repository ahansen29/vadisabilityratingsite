// Calculator: tap ratings, set family, see combined rating and pay. The math runs on the .NET API.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Platform, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { CardLinks, type CardLink } from '@/components/CardLinks';
import { Faq, faqLd, type FaqItem } from '@/components/Faq';
import { Blocks } from '@/components/Rich';
import { useShell } from '@/components/Shell';
import { Btn, Fine, Hero, MonoLabel, Pad, PadGrid, PageHead, Panel, Seg, StepHead, Stepper, TextLink, Track, Wrap, useUi } from '@/components/ui';
import type { CalculateResult } from '@/engine/engine';
import { money } from '@/lib/format';
import { engine, meta as siteMeta, SITE_NAME, SITE_URL, toolLd, useInputs, useMeta } from '@/lib/site';
import { LIMBS, MAX_RATINGS, TENS, toHash, useProfile, type Limb, type Profile } from '@/lib/profile';
import { BAR_PALETTE, barInk, F, PILL, R, R_KEY, WIDE, type Palette } from '@/lib/theme';
import { Icon } from '@/components/Icon';
import { MarkSolid } from '@/components/Mark';
import { Ribbon } from '@/components/Ribbon';
import { useViewportWidth } from '@/lib/device';
import { useStyles, useTheme } from '@/lib/themeContext';

const SHARE_ORIGIN = 'https://va-disability-rating.com';

const example = (s: Profile): Profile => ({
  ...s,
  ratings: [
    { id: s.nid, v: 50, limb: '' },
    { id: s.nid + 1, v: 30, limb: 'll' },
    { id: s.nid + 2, v: 20, limb: 'rl' },
    { id: s.nid + 3, v: 10, limb: '' },
  ],
  nid: s.nid + 4,
  married: true,
  kids: 1,
});

export default function Calculator() {
  const { C } = useTheme();
  const st = useStyles(makeStyles);
  const ui = useUi();
  const meta = useMeta();
  const year = meta?.year ?? new Date().getFullYear();
  const { profile, update } = useProfile();
  const width = useViewportWidth();
  const wide = width != null && width >= WIDE;
  const calcIn = useInputs();
  const data = useMemo(() => engine.calculate(calcIn.ratings, calcIn.family), [calcIn]);
  const resultsRef = useRef<View>(null);
  const { scrollToView, setBottomBar } = useShell();
  const has = profile.ratings.length > 0;

  // Phone summary bar: rating + pay pinned to the bottom, tap to jump to the results.
  useEffect(() => {
    if (wide || !has || !data) { setBottomBar(null); return; }
    setBottomBar(
      <View style={{ gap: 8 }}>
        <WholeBar data={data} mini />
        <View style={st.barRow}>
          <Text style={st.barText}>
            <Text style={st.barRating}>{data.combined}%</Text>
            <Text style={st.barPay}>{'  '}{money(data.pay.monthly)} a month</Text>
          </Text>
          <Btn small label="See details" onPress={() => scrollToView(resultsRef)} />
        </View>
      </View>,
    );
  }, [wide, has, data, setBottomBar, scrollToView, st, C]);
  useEffect(() => () => setBottomBar(null), [setBottomBar]);

  const addRating = (v: number) => update((s) => (s.ratings.length >= MAX_RATINGS ? s : { ...s, ratings: [...s.ratings, { id: s.nid, v, limb: '' }], nid: s.nid + 1 }));
  const removeRating = (id: number) => update((s) => ({ ...s, ratings: s.ratings.filter((r) => r.id !== id) }));
  const setLimb = (id: number, limb: Limb) => update((s) => ({ ...s, ratings: s.ratings.map((r) => (r.id === id ? { ...r, limb } : r)) }));

  const inputs = (
    <View style={{ gap: 20, flex: wide ? 1 : undefined }}>
      <Panel>
        <StepHead step={1} title="Add each rating" desc="Tap once for every condition. Tap 30% twice if you have two 30% ratings." />
        <PadGrid cols={5}>
          {TENS.map((v) => <Pad key={v} label={`${v}%`} a11y={`Add a ${v}% rating`} onPress={() => addRating(v)} />)}
        </PadGrid>
        <View style={{ marginTop: 18 }}>
          {!has ? (
            <View style={st.empty}>
              <Text style={ui.body}>Your ratings will appear here.</Text>
              <Btn kind="link" label="Try an example" onPress={() => update(example)} />
            </View>
          ) : (
            <>
              {profile.ratings.map((r, i) => (
                <RatingRow
                  key={r.id}
                  index={i}
                  v={r.v}
                  limb={r.limb}
                  bilateral={!!data?.bilateral?.ratingIndexes.includes(i)}
                  onLimb={(l) => setLimb(r.id, l)}
                  onRemove={() => removeRating(r.id)}
                />
              ))}
              <Pressable onPress={() => update((s) => ({ ...s, ratings: [] }))} style={st.clearAll} role="button" aria-label="Clear all ratings">
                <MinusIcon />
                <Text style={st.clearAllText}>Clear all ratings</Text>
              </Pressable>
              <Fine style={{ marginTop: 10 }}>Marking arms and legs lets us apply the bilateral factor when both sides are rated.</Fine>
            </>
          )}
        </View>
      </Panel>

      <Panel>
        <StepHead step={2} title="Your family" desc="Family adds to your pay once your combined rating is 30% or higher." />
        <FamRow label="Married?">
          <Seg label="Married" options={[[false, 'No'], [true, 'Yes']]} value={profile.married} onChange={(m) => update((s) => ({ ...s, married: m, aa: m ? s.aa : false }))} />
        </FamRow>
        {profile.married ? (
          <FamRow label="Spouse needs Aid & Attendance?" hint="Spouse needs help with daily activities.">
            <Seg label="Spouse Aid and Attendance" options={[[false, 'No'], [true, 'Yes']]} value={profile.aa} onChange={(aa) => update((s) => ({ ...s, aa }))} />
          </FamRow>
        ) : null}
        <FamRow label="Children under 18" hint="Include stepchildren and adopted children.">
          <Stepper label="Children under 18" value={profile.kids} onChange={(kids) => update((s) => ({ ...s, kids }))} />
        </FamRow>
        <FamRow label="Children 18–23 in school" hint="Full-time in an approved school program.">
          <Stepper label="Children 18 to 23 in school" value={profile.school} onChange={(school) => update((s) => ({ ...s, school }))} />
        </FamRow>
        <FamRow label="Dependent parents" hint="Parents who rely on you financially." last>
          <Seg label="Dependent parents" options={[[0, '0'], [1, '1'], [2, '2']]} value={profile.parents} onChange={(parents) => update((s) => ({ ...s, parents }))} />
        </FamRow>
      </Panel>
    </View>
  );

  return (
    <View>
      <PageHead
        home
        title={`VA Disability Calculator ${year}: Combined Rating & Monthly Pay`}
        description={`Free ${year} VA disability calculator. Tap your ratings to see your combined rating and monthly pay, with dependents and the bilateral factor. Built by a veteran.`}
        jsonLd={[
          { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: SITE_URL + '/', inLanguage: 'en-US' },
          {
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: SITE_NAME,
            url: SITE_URL + '/',
            logo: `${SITE_URL}/apple-touch-icon.png`,
            description: 'Free VA disability tools built by a U.S. military veteran. Not affiliated with the Department of Veterans Affairs.',
          },
          toolLd('VA Disability Calculator', '/', `Combined VA disability rating and ${year} monthly pay, with the bilateral factor and dependents.`),
          faqLd(HOME_FAQ),
        ]}
      />
      <Hero
        title="VA disability calculator"
        lead={`Tap each rating on your decision letter. Your combined rating and ${year} monthly pay update as you go.`}
        note="Your numbers stay on this device. Nothing is saved or sent."
      />
      <Wrap style={[{ paddingVertical: 28, gap: 24 }, wide && { flexDirection: 'row', alignItems: 'flex-start' }]}>
        {inputs}
        <View ref={resultsRef} collapsable={false} style={wide ? { width: 380 } : undefined}>
          <Results data={data} profile={profile} />
        </View>
      </Wrap>
      <NextQuestions />
      <Explain />
      <Faq band title="VA disability calculator: common questions" items={HOME_FAQ} />
    </View>
  );
}

function MinusIcon() {
  const { C } = useTheme();
  return <Icon name="minusCircle" size={18} color={C.red} />;
}

function RatingRow({ index, v, limb, bilateral, onLimb, onRemove }: { index: number; v: number; limb: Limb; bilateral: boolean; onLimb: (l: Limb) => void; onRemove: () => void }) {
  const { C } = useTheme();
  const st = useStyles(makeStyles);
  const choices: [Limb, string][] = [['', 'No / not sure'], ...(Object.entries(LIMBS) as [Limb, string][])];
  return (
    <View style={st.row}>
      <View style={st.rowTop}>
        <Text style={st.rrVal}>{v}%</Text>
        {bilateral ? <Text style={st.badge}>Bilateral</Text> : null}
        <View style={{ flex: 1 }} />
        <Pressable onPress={onRemove} style={st.rrX} role="button" aria-label={`Remove ${v}% rating`}>
          <MinusIcon />
          <Text style={st.rrXText}>Remove</Text>
        </Pressable>
      </View>
      <Text style={st.limbLabel}>Affects an arm or leg?</Text>
      <View style={st.limbs} role="radiogroup" aria-label={`Affects an arm or leg? Rating ${index + 1}, ${v}%`}>
        {choices.map(([k, label]) => {
          const on = limb === k;
          return (
            <Pressable key={k || 'none'} onPress={() => onLimb(k)} role="radio" aria-checked={on} style={[st.chip, on && st.chipOn]}>
              <Text style={[st.chipText, on && { color: C.white }]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// The whole person, 100 points wide. Each rating takes its share of what's left, highest first, and the
// remainder stays "healthy". The brass tick marks where the VA rounds the total.
function WholeBar({ data, mini }: { data: CalculateResult; mini?: boolean }) {
  const st = useStyles(makeStyles);
  const used = data.segments.reduce((t, sg) => t + sg.width, 0);
  const left = 100 - used;
  if (mini) {
    return (
      <View style={st.miniBar} aria-hidden>
        {data.segments.map((sg, i) => <View key={i} style={{ width: `${sg.width}%`, backgroundColor: BAR_PALETTE[i % BAR_PALETTE.length] }} />)}
        <View style={[st.miniTick, { left: `${data.combined}%` }]} />
      </View>
    );
  }
  const labelLeft = data.combined <= 55;
  return (
    <View>
      <View style={st.combBar} role="img" aria-label={`Ratings combine like this: ${data.segments.map((sg) => `${sg.rating}% adds ${sg.width}`).join(', ')}. ${left} left.`}>
        {data.segments.map((sg, i) => (
          <View key={i} style={[st.seg, { width: `${sg.width}%`, backgroundColor: BAR_PALETTE[i % BAR_PALETTE.length] }]}>
            {sg.width >= 8 ? <Text style={[st.segText, { color: barInk(i) }]} numberOfLines={1}>{sg.rating}%</Text> : null}
          </View>
        ))}
        {left >= 14 ? <View style={st.leftPart}><Text style={st.leftText} numberOfLines={1}>{left} left</Text></View> : null}
      </View>
      <View style={st.scale} aria-hidden>
        <View style={[st.tick, { left: `${data.combined}%` }]} />
        <Text style={[st.tickText, labelLeft ? { left: `${data.combined}%`, marginLeft: 8 } : { right: `${100 - data.combined}%`, marginRight: 8 }]} numberOfLines={1}>
          VA rounds to {data.combined}
        </Text>
      </View>
      {/* Key: every rating stays readable even when its slice of the bar is thin. */}
      <View style={st.key}>
        {data.segments.map((sg, i) => (
          <View key={i} style={st.keyItem}>
            <View style={[st.swatch, { backgroundColor: BAR_PALETTE[i % BAR_PALETTE.length] }]} />
            <Text style={st.keyText}>{sg.rating}%</Text>
            <Text style={st.keyAdds}>adds {sg.width}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function FamRow({ label, hint, children, last }: { label: string; hint?: string; children: React.ReactNode; last?: boolean }) {
  const st = useStyles(makeStyles);
  return (
    <View style={[st.famRow, last && { borderBottomWidth: 0 }]}>
      <View style={{ flex: 1, minWidth: 180 }}>
        <Text style={st.famLabel}>{label}</Text>
        {hint ? <Text style={st.famHint}>{hint}</Text> : null}
      </View>
      {children}
    </View>
  );
}

function Results({ data, profile }: { data: CalculateResult | null; profile: Profile }) {
  const { C } = useTheme();
  const st = useStyles(makeStyles);
  const [how, setHow] = useState(false);
  const [copied, setCopied] = useState(false);
  const has = !!data?.hasRatings;

  async function share() {
    const hash = toHash(profile);
    if (Platform.OS === 'web') {
      const url = `${window.location.origin}/${hash}`;
      try {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
      } catch {
        window.prompt('Copy this link:', url);
      }
    } else {
      await Share.share({ message: `My VA disability estimate: ${SHARE_ORIGIN}/${hash}` });
    }
  }

  const exactText = !data || !has
    ? 'Tap a rating to begin.'
    : (data.exact === data.combined ? `Exact VA math: ${data.exact}. No rounding needed.` : `Exact VA math: ${data.exact}, which rounds to ${data.combined}%.`) +
      (data.bilateral ? ' Includes the bilateral factor.' : '') +
      (data.excludedIndexes.length ? ' We left a rating out of the bilateral group because that pays more (38 CFR § 4.26(d)).' : '');

  const next = data?.next;
  return (
    <View style={st.res} aria-label="Your results">
      <View style={st.ribbon}><Ribbon height={6} radius={0} /></View>
      <View aria-live="polite" style={st.resTop}>
        <View>
          <Text style={st.resLabel}>Combined VA rating</Text>
          <View style={st.bigRow}>
            <Text style={st.big}>{data?.combined ?? 0}<Text style={st.bigPct}>%</Text></Text>
            {data?.combined ? <MarkSolid size={40} color={C.white} /> : null}
          </View>
        </View>
        <View style={st.resPay}>
          <Text style={st.resLabel}>Monthly, tax-free</Text>
          <Text style={st.month}>{money(data?.pay.monthly ?? 0)}</Text>
          <Text style={st.year}>{money(data?.pay.yearly ?? 0)} a year</Text>
        </View>
      </View>
      <Text style={st.exact}>{exactText}</Text>

      {has && data ? (
        <View style={{ marginTop: 18 }}>
          <Text style={st.resSub}>How your ratings combine</Text>
          <WholeBar data={data} />
          <Fine night>The bar is you as a whole person. Each rating takes its share of what’s left, highest first.</Fine>
        </View>
      ) : null}

      {data?.familyBelow30 ? <Text style={st.goldNote}>Family amounts start at 30%. They’ll be added once you reach it.</Text> : null}

      {has && data && next ? (
        <View style={st.nextBox}>
          {data.combined >= 100 ? (
            <Text style={st.nextH}>You’re at 100%, the highest combined rating.</Text>
          ) : (
            <>
              <Text style={st.nextH}>You’re {next.pointsAway} {next.pointsAway === 1 ? 'point' : 'points'} from {next.target}%.</Text>
              <Track pct={next.progress} />
              <View style={st.tier}>
                <Text style={st.tierText}>{next.lowEdge}</Text>
                <Text style={st.tierText}>{next.highEdge} = {next.target}%</Text>
              </View>
              <Text style={st.resText}>
                {next.needOneRating ? `One more condition rated ${next.needOneRating}% or higher would get you to ${next.target}%.` : `Reaching ${next.target}% would take more than one new condition.`}
              </Text>
              <Text style={st.resText}>{next.target}% pays {money(next.targetMonthly)}/month for your household, {money(next.increase)} more.</Text>
              <Text style={{ paddingVertical: 6 }}><TextLink href="/increase-rating" style={{ color: C.sky, fontSize: 17 }}>How to increase your rating</TextLink></Text>
            </>
          )}
        </View>
      ) : null}

      {has && data ? (
        <View style={st.how}>
          <Pressable onPress={() => setHow((h) => !h)} style={st.howHead} role="button" aria-expanded={how}>
            <Text style={st.howText}>Show how this was calculated</Text>
            <Icon name={how ? 'minus' : 'plus'} size={18} color={C.nightText2} />
          </Pressable>
          {how ? (
            <View style={{ paddingTop: 6 }}>
              <MonoLabel night>Your monthly pay</MonoLabel>
              <View style={{ marginVertical: 8 }}>
                {data.pay.lines.map((l, i) => (
                  <View key={i} style={st.line}>
                    <Text style={st.lineL}>{l.label}</Text>
                    <Text style={st.lineR}>{(l.isAddOn ? '+' : '') + money(l.amount)}</Text>
                  </View>
                ))}
              </View>
              <MonoLabel night>Your rating, step by step</MonoLabel>
              <View style={{ marginTop: 8, gap: 8 }}>
                {data.steps.map((t, i) => (
                  <View key={i} style={{ flexDirection: 'row', gap: 10 }}>
                    <Text style={st.stepN}>{i + 1}</Text>
                    <Text style={[st.resText, { flex: 1, marginTop: 0 }]}>{t}</Text>
                  </View>
                ))}
              </View>
              <Fine night>Per 38 CFR § 4.25 (combined ratings) and § 4.26 (bilateral factor). <TextLink href="/combined-ratings-table" style={{ color: C.gold }}>See the full combined ratings table</TextLink>.</Fine>
            </View>
          ) : null}
        </View>
      ) : null}

      <View style={st.actions}>
        <Btn label={copied ? 'Link copied' : Platform.OS === 'web' ? 'Copy link to my results' : 'Share my results'} onPress={share} style={{ flexGrow: 1 }} />
        {Platform.OS === 'web' ? <Btn kind="ghost" label="Print" onPress={() => window.print()} /> : null}
        <Btn kind="ghost" label="Check it in the ratings table" href="/combined-ratings-table" />
      </View>
      <Fine night>The link holds your numbers so you can send it to a spouse or VSO. Nothing is stored on our side.</Fine>
    </View>
  );
}

const NO_FAMILY = { married: false, aa: false, kids: 0, school: 0, parents: 0 };
const alone = (r: number) => money(engine.pay(r, NO_FAMILY).total);
const withSpouse = (r: number) => money(engine.pay(r, { ...NO_FAMILY, married: true }).total);

// Answers questions people type into Google. Dollar amounts come from rates.json, so they update each December.
const HOME_FAQ: FaqItem[] = [
  { q: 'How is a combined VA disability rating calculated?', a: 'The VA doesn’t add ratings together. It sorts them from highest to lowest, and each rating applies only to the “healthy” part left after the ones before it (38 CFR § 4.25). The result is rounded to the nearest 10. For example, 60% and 30% make 72, which rounds to **70%**. [Read how VA math works](/learn/how-va-math-works).' },
  { q: `How much is 100% VA disability per month in ${siteMeta.year}?`, a: `**${alone(100)} a month** for a veteran alone, or ${withSpouse(100)} with a spouse, at rates effective ${siteMeta.effectiveLabel}. Children and dependent parents add more. [See the full ${siteMeta.year} pay chart](/pay-rates).` },
  { q: `How much is 10% VA disability per month in ${siteMeta.year}?`, a: `**${alone(10)} a month**. At 10% and 20% the amount is the same whether or not you have dependents. Family amounts start at 30%.` },
  { q: 'Does the VA round disability ratings up?', a: 'The final combined value is rounded to the nearest 10: a value ending in 5 or more rounds up, anything less rounds down. So 85 becomes **90%**, but 84 becomes **80%**.' },
  { q: 'What is the bilateral factor?', a: 'When conditions affect both arms or both legs, the VA combines those ratings first and adds 10% of that value before combining with everything else (38 CFR § 4.26). Mark the arm or leg on each rating and the calculator applies it for you. [Bilateral factor explained](/learn/bilateral-factor-explained).' },
  { q: 'When do dependents increase VA disability pay?', a: 'Once your combined rating is **30% or higher**. A spouse, children under 18, children 18–23 in school and dependent parents each add to your monthly pay. [How to add a dependent](/learn/adding-a-dependent-to-your-va-file).' },
  { q: 'Is VA disability compensation taxable?', a: 'No. VA disability compensation is not taxable federal income, and you don’t report it on your federal tax return.' },
  { q: 'How can I increase my VA disability rating?', a: 'File for an increase if a condition got worse, claim secondary conditions, or claim conditions you never filed for. [See every option and what it would take to reach your next rating](/increase-rating).' },
  { q: 'Is this an official VA calculator?', a: 'No. It’s a free, independent tool built by a veteran using the VA’s published rate tables and the rating rules in 38 CFR Part 4. Your official VA decision is what counts.' },
];

const CARDS: CardLink[] = [
  { href: '/increase-rating', title: 'How do I increase my rating?', sub: 'What it takes to reach your next rating, the official ways to raise it, and common VA ratings explained.', cta: 'Increase my rating' },
  { href: '/conditions', title: 'How is my condition rated?', sub: 'Tinnitus, PTSD, back, sleep apnea and more: what each rating requires and pays.', cta: 'VA ratings by condition' },
  { href: '/back-pay', title: 'What’s my back pay?', sub: 'Month by month from your effective date.', cta: 'Back pay estimator' },
  { href: '/abroad', title: 'Can I live abroad on this?', sub: 'What your payment covers in popular countries.', cta: 'Abroad tool' },
];

function NextQuestions() {
  const { C } = useTheme();
  const st = useStyles(makeStyles);
  const ui = useUi();
  return (
    <View style={{ backgroundColor: C.band, paddingVertical: 40 }}>
      <Wrap>
        <Text style={st.bandH} role="heading" aria-level={2}>Your next questions, answered</Text>
        <Text style={[ui.body, { marginBottom: 20 }]}>Your ratings carry over to every tool.</Text>
        <CardLinks cards={CARDS} />
      </Wrap>
    </View>
  );
}

function Explain() {
  const st = useStyles(makeStyles);
  const ui = useUi();
  return (
    <Wrap style={{ paddingVertical: 40 }}>
      <Text style={st.bandH} role="heading" aria-level={2}>Why 50% + 50% isn’t 100%</Text>
      <View style={st.cards}>
        {[
          ['Highest rating first', 'The VA starts with your biggest rating. 50% disabled means 50% “healthy” is left.'],
          ['The next one applies to what’s left', 'A second 50% takes half of the remaining 50%, which is 25. Together that’s 75%, not 100%.'],
          ['Then round to the nearest 10', '75 rounds up to 80. That’s why 50% + 50% pays as 80%.'],
        ].map(([t, b], i) => (
          <View key={i} style={st.card}>
            <Text style={st.explainN}>{i + 1}</Text>
            <Text style={st.cardTitle}>{t}</Text>
            <Text style={[ui.body, { fontSize: 16 }]}>{b}</Text>
          </View>
        ))}
      </View>
      <View style={{ marginTop: 16 }}>
        <Blocks blocks={[{ type: 'p', text: '[Read the full guide to VA math](/learn/how-va-math-works)' }]} />
      </View>
    </Wrap>
  );
}

const makeStyles = (C: Palette) => StyleSheet.create({
  empty: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10, paddingVertical: 14, paddingHorizontal: 16, borderWidth: 1, borderStyle: 'dashed', borderColor: C.border, borderRadius: R_KEY },
  row: { borderTopWidth: 1, borderTopColor: C.line, paddingVertical: 14 },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rrVal: { fontFamily: F.head, fontSize: 24, lineHeight: 28, letterSpacing: -0.6, color: C.ink, fontVariant: ['tabular-nums'] },
  badge: { fontFamily: F.bodySemi, fontSize: 13, color: C.goldInk, backgroundColor: C.goldSoft, paddingVertical: 3, paddingHorizontal: 10, borderRadius: PILL, overflow: 'hidden', flexShrink: 0 },
  rrX: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 4 },
  rrXText: { fontFamily: F.bodySemi, fontSize: 15, color: C.red },
  clearAll: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 44, marginTop: 6, borderWidth: 1, borderColor: C.border, borderRadius: PILL },
  clearAllText: { fontFamily: F.bodySemi, fontSize: 15, color: C.red },
  limbLabel: { fontFamily: F.body, fontSize: 14, color: C.muted, marginTop: 6, marginBottom: 8 },
  limbs: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { minHeight: 36, justifyContent: 'center', paddingHorizontal: 13, borderRadius: PILL, borderWidth: 1, borderColor: C.border, backgroundColor: C.surface },
  chipOn: { backgroundColor: C.sel, borderColor: C.sel },
  chipText: { fontFamily: F.mono, fontSize: 14, color: C.text },
  famRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: C.line },
  famLabel: { fontFamily: F.bodySemi, fontSize: 17, color: C.text },
  famHint: { fontFamily: F.body, fontSize: 14, color: C.muted2 },
  // The result instrument: the one dark surface on the page. Every answer on the site lives on one of these.
  res: { backgroundColor: C.navy, borderRadius: R, padding: 28, overflow: 'hidden', borderWidth: C.scheme === 'dark' ? 1 : 0, borderColor: C.nightLine },
  // The brand ribbon runs along the panel's top edge.
  ribbon: { marginTop: -28, marginHorizontal: -28, marginBottom: 22 },
  resTop: { gap: 18 },
  resLabel: { fontFamily: F.mono, fontSize: 14, color: C.nightMuted },
  big: { fontFamily: F.num, fontSize: 104, lineHeight: 100, letterSpacing: -5, color: C.white, fontVariant: ['tabular-nums'], marginTop: 6 },
  bigPct: { fontSize: 44, letterSpacing: 0, color: C.gold },
  // The brand chevrons stamp the answer once there is one.
  bigRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  resPay: { paddingTop: 16, borderTopWidth: 1, borderTopColor: C.nightLine },
  month: { fontFamily: F.num, fontSize: 34, lineHeight: 40, marginTop: 2, letterSpacing: -0.8, color: C.white, fontVariant: ['tabular-nums'] },
  year: { fontFamily: F.body, fontSize: 15, color: C.nightText, fontVariant: ['tabular-nums'] },
  exact: { fontFamily: F.body, fontSize: 15, lineHeight: 22, color: C.nightText, marginTop: 10 },
  resSub: { fontFamily: F.bodySemi, fontSize: 15, color: C.nightText2, marginBottom: 10 },
  combBar: { flexDirection: 'row', height: 44, borderRadius: 12, backgroundColor: C.nightTrack, overflow: 'hidden' },
  seg: { height: '100%', alignItems: 'center', justifyContent: 'center', borderRightWidth: 2, borderRightColor: C.navy },
  segText: { fontFamily: F.num, fontSize: 14, fontVariant: ['tabular-nums'] },
  leftPart: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  leftText: { fontFamily: F.body, fontSize: 14, color: C.nightMuted },
  scale: { height: 24, position: 'relative' },
  tick: { position: 'absolute', top: 0, width: 2, height: 14, marginLeft: -1, backgroundColor: C.gold },
  tickText: { position: 'absolute', top: 2, fontFamily: F.bodySemi, fontSize: 13, color: C.gold },
  key: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 6, marginTop: 4 },
  keyItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  swatch: { width: 10, height: 10, borderRadius: 5 },
  keyText: { fontFamily: F.bodySemi, fontSize: 14, color: C.white, fontVariant: ['tabular-nums'] },
  keyAdds: { fontFamily: F.body, fontSize: 14, color: C.nightText, fontVariant: ['tabular-nums'] },
  miniBar: { flexDirection: 'row', height: 6, borderRadius: PILL, backgroundColor: C.nightTrack, overflow: 'hidden', position: 'relative' },
  miniTick: { position: 'absolute', top: 0, bottom: 0, width: 2, marginLeft: -1, backgroundColor: C.white },
  goldNote: { fontFamily: F.body, fontSize: 15, color: C.gold, marginTop: 12 },
  nextBox: { backgroundColor: C.nightCard, borderRadius: R_KEY, padding: 18, marginTop: 20, gap: 8 },
  nextH: { fontFamily: F.head, fontSize: 19, lineHeight: 24, letterSpacing: -0.4, color: C.white },
  tier: { flexDirection: 'row', justifyContent: 'space-between' },
  tierText: { fontFamily: F.body, fontSize: 13, color: C.nightMuted, fontVariant: ['tabular-nums'] },
  resText: { fontFamily: F.body, fontSize: 16, lineHeight: 23, color: C.nightText, marginTop: 2 },
  how: { marginTop: 18, borderTopWidth: 1, borderTopColor: C.nightLine },
  howHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 50 },
  howText: { fontFamily: F.bodySemi, fontSize: 16, color: C.nightText2 },
  line: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: C.nightLine },
  lineL: { fontFamily: F.body, fontSize: 15, color: C.nightText2, flexShrink: 1 },
  lineR: { fontFamily: F.bodySemi, fontSize: 15, color: C.white, fontVariant: ['tabular-nums'] },
  stepN: { fontFamily: F.num, fontSize: 15, lineHeight: 22, color: C.gold, width: 18, textAlign: 'right', fontVariant: ['tabular-nums'] },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 22 },
  barRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  barText: { flexShrink: 1 },
  barRating: { fontFamily: F.num, fontSize: 26, letterSpacing: -0.8, color: C.white, fontVariant: ['tabular-nums'] },
  barPay: { fontFamily: F.bodySemi, fontSize: 16, color: C.nightText2, fontVariant: ['tabular-nums'] },
  bandH: { fontFamily: F.head, fontSize: 28, lineHeight: 33, letterSpacing: -0.8, color: C.ink, marginBottom: 8 },
  cards: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 32, rowGap: 24, marginTop: 18 },
  card: { flexGrow: 1, flexBasis: 240, borderTopWidth: 1, borderTopColor: C.border, paddingTop: 16, gap: 8 },
  cardTitle: { fontFamily: F.head, fontSize: 19, lineHeight: 24, letterSpacing: -0.4, color: C.ink },
  explainN: { fontFamily: F.num, fontSize: 30, lineHeight: 34, letterSpacing: -0.8, color: C.scheme === 'dark' ? C.gold : C.goldInk, fontVariant: ['tabular-nums'] },
});

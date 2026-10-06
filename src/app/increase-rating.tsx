// How to increase my rating: where you stand, the official ways to raise a rating, and a mini dictionary
// of common ratings with links to the VA rating schedule. Phrased as "what the schedule says", never a prediction.
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Faq, faqLd, type FaqItem } from '@/components/Faq';
import { ProfileStrip } from '@/components/ProfileStrip';
import { Icon } from '@/components/Icon';
import { Btn, Fine, Hero, Night, PageHead, Panel, PanelTitle, TextLink, Track, Wrap, useUi } from '@/components/ui';
import { ABR_URL, BODY_SYSTEMS, DBQ_URL, RATING_SCHEDULE_URL, VERIFIED_LABEL, cfrUrl, type BodySystem } from '@/data/common-ratings';
import { CONDITIONS } from '@/data/rating-criteria';
import { delta, money } from '@/lib/format';
import { F, R, type Palette } from '@/lib/theme';
import { useStyles, useTheme } from '@/lib/themeContext';
import { engine, meta, useInputs } from '@/lib/site';

type Way = { title: string; when: string; body: string; href: string; link: string; guides?: { href: string; label: string }[] };

const WAYS: Way[] = [
  {
    title: 'Ask for an increase', when: 'A rated condition got worse',
    body: 'File a new claim for the same condition. The VA schedules an exam and rates it on how it is now. Bring recent treatment records that show the change.',
    href: 'https://www.va.gov/disability/file-disability-claim-form-21-526ez/', link: 'File a claim (VA Form 21-526EZ)',
  },
  {
    title: 'Claim a secondary condition', when: 'A rated condition caused another one',
    body: 'A condition caused or made worse by one you’re already rated for can be service-connected too, under 38 CFR § 3.310. A medical opinion linking the two usually matters most.',
    href: 'https://www.va.gov/disability/eligibility/', link: 'Eligibility on VA.gov',
    guides: [{ href: '/learn/secondary-service-connection', label: 'Our guide to secondary claims' }, { href: '/secondary-conditions', label: 'Map of common secondary conditions' }],
  },
  {
    title: 'Claim a condition you haven’t filed', when: 'Something from service was never claimed',
    body: 'Some conditions are presumed service-connected, so you don’t have to prove the link: certain illnesses from burn pits, Agent Orange and Gulf War service under the PACT Act, and chronic illnesses that show up within a year of discharge.',
    href: 'https://www.va.gov/resources/the-pact-act-and-your-va-benefits/', link: 'PACT Act on VA.gov',
  },
  {
    title: 'Disagree with a decision', when: 'You think the VA got it wrong',
    body: 'You generally have 1 year from the decision letter. Choose a Higher-Level Review (no new evidence), a Supplemental Claim (new evidence), or an appeal to the Board.',
    href: 'https://www.va.gov/decision-reviews/', link: 'Decision reviews on VA.gov',
    guides: [{ href: '/learn/supplemental-claim-vs-higher-level-review', label: 'Which review to pick' }],
  },
  {
    title: 'Individual Unemployability (TDIU)', when: 'You can’t keep a steady job because of service-connected conditions',
    body: 'TDIU pays at the 100% rate without a 100% rating. It usually needs one condition at 60%+, or a combined 70%+ with one condition at 40%+.',
    href: 'https://www.va.gov/disability/eligibility/special-claims/unemployability/', link: 'TDIU on VA.gov',
  },
  {
    title: 'Special Monthly Compensation (SMC)', when: 'Loss of use, needing help daily, or being housebound',
    body: 'SMC is paid on top of (or above) the regular rate for specific losses, such as loss of use of a hand or foot, or needing aid and attendance.',
    href: 'https://www.va.gov/disability/compensation-rates/special-monthly-compensation-rates/', link: 'SMC rates on VA.gov',
  },
];

const BEFORE: { text: string; href: string; link: string }[] = [
  { text: 'File an Intent to File first. It holds your start date for up to a year while you gather evidence, which can mean more back pay.', href: 'https://www.va.gov/resources/your-intent-to-file-a-va-claim/', link: 'Intent to File' },
  { text: 'Read the exam form (DBQ) for your condition so you know what the examiner measures. Describe your worst days honestly.', href: DBQ_URL, link: 'VA exam forms (DBQs)' },
  { text: 'Get free help from an accredited VSO, attorney or claims agent. You never have to pay to file a claim.', href: 'https://www.va.gov/get-help-from-accredited-representative/', link: 'Find accredited help' },
];

type Sort = 'common' | 'highest';

const INCREASE_FAQ: FaqItem[] = [
  { q: 'Can my VA rating go down if I file for an increase?', a: 'Yes. A claim for an increase means a new exam, and if the condition has improved the VA can lower the rating. A rating held for 20 years or more can’t be reduced below that level except for fraud.' },
  { q: 'What is a secondary service-connected condition?', a: 'A condition caused or made worse by a condition you’re already rated for, such as knee problems from favoring a rated ankle. It can be service-connected under 38 CFR § 3.310 and rated on its own.' },
  { q: 'What are the most common VA disability ratings?', a: 'Tinnitus, hearing loss, limited knee motion, PTSD, and back or neck strain are among the most common, according to VA’s Annual Benefits Report. See the list of common VA ratings on this page.' },
  { q: 'What is the VA rating for tinnitus?', a: '**10%**, and that’s the maximum. It’s a single rating whether the ringing is in one ear or both (diagnostic code 6260).' },
  { q: 'What is the VA rating for sleep apnea with a CPAP?', a: '**50%** when a breathing device such as a CPAP is required, under diagnostic code 6847. Persistent daytime sleepiness alone is 30%.' },
  { q: 'What is the VA rating for PTSD?', a: 'PTSD is rated 0, 10, 30, 50, 70 or 100% under the General Rating Formula for Mental Disorders, based on how much symptoms affect work and relationships. All mental health conditions share one rating.' },
  { q: 'How long do I have to appeal a VA decision?', a: 'Generally **one year** from the date on your decision letter to request a Higher-Level Review or appeal to the Board. A Supplemental Claim with new evidence can be filed later, but filing within a year protects your effective date.' },
  { q: 'What is TDIU?', a: 'Total Disability based on Individual Unemployability pays at the 100% rate if service-connected conditions keep you from holding a steady job. It usually needs one condition at 60%+, or a combined 70%+ with one condition at 40%+.' },
];

export default function IncreaseRating() {
  const { C } = useTheme();
  const st = useStyles(makeStyles);
  const ui = useUi();
  const [target, setTarget] = useState<number | null>(null);
  const { ratings, family } = useInputs();
  const data = useMemo(() => engine.nextRating(ratings, family, target), [ratings, family, target]);
  const has = ratings.length > 0;
  const atMax = has && data.summary.combined >= 100;
  const best = data.rows.find((r) => r.hit);

  return (
    <View>
      <PageHead
        title={`How to Increase Your VA Disability Rating (${meta.year} Guide)`}
        description="The official ways to raise your VA disability rating, what it takes to reach 70, 80, 90 or 100%, and the most common VA ratings explained with 38 CFR links."
        crumbs={[['Increase your rating', '/increase-rating']]}
        jsonLd={faqLd(INCREASE_FAQ)}
      />
      <Hero
        eyebrow="Increase my rating"
        title="How to increase your VA rating"
        lead="Where you stand, the official ways to raise a rating, and what the VA rating schedule says about the most common conditions."
      />
      <ProfileStrip summary={data.summary} />
      <Wrap style={{ paddingVertical: 28, gap: 20 }}>
        {/* 1. Where you stand */}
        {has && !atMax ? (
          <Night>
            <View style={st.targetRow}>
              <Text style={st.nightLabel}>Reach</Text>
              <View style={st.targets} role="radiogroup" aria-label="Target rating">
                {[70, 80, 90, 100].map((t) => {
                  const on = data.target === t;
                  return (
                    <Pressable key={t} onPress={() => setTarget(t)} role="radio" aria-checked={on} aria-label={`Target ${t}%`} style={[st.target, on && st.targetOn]}>
                      <Text style={[st.targetText, on && { color: C.onBrand }]}>{t}%</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
            <Text style={st.answer} aria-live="polite">{data.answer}</Text>
            <Text style={st.sub}>{data.sub}</Text>
            <Track wide pct={data.progress} />
            {best ? <Text style={st.nightText}>At {best.rating}%, your household would get {money(best.monthly)}/month ({delta(best.increase)}).</Text> : null}
            <Btn kind="ghost" small href="/" label="Try your own changes in the calculator" style={{ alignSelf: 'flex-start', marginTop: 16 }} />
          </Night>
        ) : (
          <Panel>
            <Text style={ui.body}>
              {atMax
                ? 'You’re at 100%, the highest combined rating. Special Monthly Compensation (below) is the only way to receive more.'
                : 'Add your ratings on the calculator and this page will show exactly what it takes to reach your next rating.'}
            </Text>
          </Panel>
        )}

        {/* 2. Ways to raise a rating */}
        <View style={{ gap: 6, marginTop: 8 }}>
          <Text style={st.h2} role="heading" aria-level={2}>Ways to raise your rating</Text>
          <Text style={ui.body}>These are the official routes. Each one links to the matching page on VA.gov.</Text>
        </View>
        <View style={st.grid}>
          {WAYS.map((w, i) => (
            <View key={w.title} style={st.way}>
              <Text style={st.wayN}>{i + 1}</Text>
              <Text style={st.wayTitle}>{w.title}</Text>
              <Text style={st.wayWhen}>{w.when}</Text>
              <Text style={st.wayBody}>{w.body}</Text>
              {w.guides?.map((g) => <TextLink key={g.href} href={g.href} style={st.wayLink}>{g.label}</TextLink>)}
              <TextLink href={w.href} style={st.wayLink}>{w.link} ↗</TextLink>
            </View>
          ))}
        </View>

        <Panel>
          <PanelTitle>Before you file</PanelTitle>
          <View style={{ gap: 12 }}>
            {BEFORE.map((b) => (
              <View key={b.link} style={st.li}>
                <View style={{ paddingTop: 4 }}><Icon name="check" size={17} color={C.green} /></View>
                <Text style={[ui.body, { flex: 1 }]}>{b.text} <TextLink href={b.href}>{b.link} ↗</TextLink></Text>
              </View>
            ))}
          </View>
          <View style={st.warn}>
            <Text style={st.warnText}>
              <Text style={{ fontFamily: F.bodyBold }}>Good to know: </Text>
              a claim for an increase means a new exam. If the condition has improved, the VA can lower the rating. Ratings held for 20 years or more are protected.
            </Text>
          </View>
        </Panel>

        {/* 3. Mini dictionary */}
        <Dictionary />

        <Faq title="Questions about raising a VA rating" items={INCREASE_FAQ} />

        <Fine>
          Free general information, not legal or medical advice. Only claim conditions you actually have. Your official VA decision governs your benefits.
        </Fine>
      </Wrap>
    </View>
  );
}

function Dictionary() {
  const { C } = useTheme();
  const st = useStyles(makeStyles);
  const ui = useUi();
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<Sort>('common');
  const [system, setSystem] = useState<BodySystem | null>(null);

  const list = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const hay = (c: (typeof CONDITIONS)[number]) => `${c.name} ${c.dc} ${c.system} ${c.keywords ?? ''}`.toLowerCase();
    return CONDITIONS
      .filter((c) => (!system || c.system === system) && words.every((w) => hay(c).includes(w)))
      .sort((a, b) => (sort === 'highest' ? Math.max(...b.levels) - Math.max(...a.levels) : 0) || a.rank - b.rank);
  }, [q, sort, system]);

  return (
    <View style={{ gap: 14, marginTop: 8 }}>
      <View style={{ gap: 6 }}>
        <Text style={st.h2} role="heading" aria-level={2}>Common VA ratings, explained</Text>
        <Text style={ui.body}>
          What the VA rating schedule allows for the conditions veterans are rated for most. Tap a source link for the full criteria.
        </Text>
      </View>

      <TextInput
        value={q}
        onChangeText={setQ}
        placeholder="Search: knee, PTSD, 5260, sleep apnea…"
        placeholderTextColor={C.muted2}
        style={st.search}
        aria-label="Search common VA ratings"
        autoCorrect={false}
      />
      <View style={st.chips}>
        <Text style={st.chipLabel}>Sort</Text>
        {(['common', 'highest'] as Sort[]).map((s) => (
          <Chip key={s} label={s === 'common' ? 'Most common' : 'Highest possible rating'} on={sort === s} onPress={() => setSort(s)} />
        ))}
      </View>
      <View style={st.chips}>
        <Text style={st.chipLabel}>Show</Text>
        <Chip label="All" on={!system} onPress={() => setSystem(null)} />
        {BODY_SYSTEMS.map((b) => <Chip key={b} label={b} on={system === b} onPress={() => setSystem(system === b ? null : b)} />)}
      </View>

      <Text style={st.count} aria-live="polite">{list.length} {list.length === 1 ? 'condition' : 'conditions'}</Text>
      <View style={st.grid}>
        {list.map((c) => {
          const max = Math.max(...c.levels);
          return (
            <View key={c.dc} style={st.entry}>
              <View style={st.entryTop}>
                <TextLink href={`/conditions/${c.slug}`} style={st.entryName}>{c.name}</TextLink>
                <Text style={st.max}>up to {max}%</Text>
              </View>
              <Text style={st.meta}>DC {c.dc} · {c.system}</Text>
              <View style={st.levels} role="list" aria-label={`Ratings allowed: ${c.levels.map((l) => l + '%').join(', ')}`}>
                {c.levels.map((l) => (
                  <Text key={l} style={[st.level, l === max && st.levelMax]} role="listitem">{l}%</Text>
                ))}
              </View>
              <Text style={st.what}>{c.what}</Text>
              {c.note ? <Text style={st.note}>{c.note}</Text> : null}
              <View style={st.links}>
                <TextLink href={`/conditions/${c.slug}`} style={st.small}>Every level explained, with pay</TextLink>
                <TextLink href={cfrUrl(c.cfr)} style={st.small}>Full criteria: 38 CFR § {c.cfr} ↗</TextLink>
                {c.va ? <TextLink href={c.va.href} style={st.small}>{c.va.label} ↗</TextLink> : null}
              </View>
            </View>
          );
        })}
      </View>
      {list.length === 0 ? (
        <Panel>
          <Text style={ui.body}>
            Not in this short list yet. Search the full <TextLink href={RATING_SCHEDULE_URL}>VA rating schedule (38 CFR Part 4) ↗</TextLink>.
          </Text>
        </Panel>
      ) : null}
      <Fine>
        Levels checked against 38 CFR Part 4 in {VERIFIED_LABEL}. “Most common” order is approximate, from the{' '}
        <TextLink href={ABR_URL}>VA Annual Benefits Report ↗</TextLink>. Examiners use the VA’s public{' '}
        <TextLink href={DBQ_URL}>exam forms (DBQs) ↗</TextLink>.
      </Fine>
    </View>
  );
}

function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  const { C } = useTheme();
  const st = useStyles(makeStyles);
  return (
    <Pressable onPress={onPress} role="button" aria-pressed={on} style={[st.chip, on && st.chipOn]}>
      <Text style={[st.chipText, on && { color: C.white }]}>{label}</Text>
    </Pressable>
  );
}

const makeStyles = (C: Palette) => StyleSheet.create({
  targetRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12, marginBottom: 16 },
  nightLabel: { fontFamily: F.monoSemi, fontSize: 13, color: C.nightMuted },
  answer: { fontFamily: F.head, fontSize: 21, letterSpacing: -0.4, lineHeight: 29, color: C.white },
  sub: { fontFamily: F.mono, fontSize: 14, color: C.nightText, marginTop: 8, marginBottom: 4 },
  nightText: { fontFamily: F.body, fontSize: 16, lineHeight: 24, color: C.nightText2, marginTop: 12 },
  h2: { fontFamily: F.head, fontSize: 23, letterSpacing: -0.4, color: C.ink },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  way: { flexGrow: 1, flexBasis: 300, backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: R, padding: 20, gap: 6 },
  wayN: { fontFamily: F.head, fontSize: 20, letterSpacing: -0.4, color: C.gold },
  wayTitle: { fontFamily: F.headBold, fontSize: 17, color: C.ink },
  wayWhen: { fontFamily: F.bodySemi, fontSize: 15, color: C.steel },
  wayBody: { fontFamily: F.body, fontSize: 16, lineHeight: 24, color: C.muted, flexGrow: 1 },
  wayLink: { fontSize: 15, marginTop: 6 },
  li: { flexDirection: 'row', gap: 10 },
  check: { fontFamily: F.bodyBold, fontSize: 17, lineHeight: 26, color: C.green },
  warn: { marginTop: 16, backgroundColor: C.goldSoft, borderRadius: 12, padding: 14 },
  warnText: { fontFamily: F.body, fontSize: 15, lineHeight: 22, color: C.text },
  search: { fontFamily: F.body, fontSize: 17, color: C.text, backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: 12, paddingVertical: 14, paddingHorizontal: 16 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  chipLabel: { fontFamily: F.monoSemi, fontSize: 12, color: C.muted2, width: 44 },
  targets: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  target: { minWidth: 72, minHeight: 44, borderRadius: 999, borderWidth: 1, borderColor: C.nightLine, backgroundColor: C.nightCard, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  targetOn: { backgroundColor: C.brand, borderColor: C.brand },
  targetText: { fontFamily: F.headBold, fontSize: 16, color: C.white },
  chip: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 999, borderWidth: 1, borderColor: C.border, backgroundColor: C.surface, minHeight: 36, justifyContent: 'center' },
  chipOn: { backgroundColor: C.sel, borderColor: C.sel },
  chipText: { fontFamily: F.bodySemi, fontSize: 14, color: C.text },
  count: { fontFamily: F.mono, fontSize: 13, color: C.muted2 },
  entry: { flexGrow: 1, flexBasis: 300, backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: R, padding: 18, gap: 8 },
  entryTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
  entryName: { fontFamily: F.headBold, fontSize: 16, lineHeight: 22, color: C.ink, flexShrink: 1 },
  max: { fontFamily: F.monoSemi, fontSize: 13, color: C.goldInk, backgroundColor: C.goldSoft, paddingVertical: 3, paddingHorizontal: 8, borderRadius: 999, overflow: 'hidden', flexShrink: 0 },
  meta: { fontFamily: F.mono, fontSize: 13, color: C.muted2 },
  levels: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  level: { fontFamily: F.monoSemi, fontSize: 13, color: C.text, backgroundColor: C.row, borderRadius: 999, paddingVertical: 4, paddingHorizontal: 8, overflow: 'hidden' },
  levelMax: { backgroundColor: C.sel, color: C.white },
  what: { fontFamily: F.body, fontSize: 16, lineHeight: 23, color: C.muted },
  note: { fontFamily: F.body, fontSize: 14, lineHeight: 20, color: C.muted2 },
  links: { gap: 4, marginTop: 4 },
  small: { fontSize: 14 },
});

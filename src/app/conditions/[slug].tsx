// One page per common condition: what each rating level requires (38 CFR Part 4), what it pays,
// and what it would do to the visitor's own combined rating. Pre-rendered for search.
import { useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Faq, faqLd, type FaqItem } from '@/components/Faq';
import { RatingChecker } from '@/components/RatingChecker';
import { Icon } from '@/components/Icon';
import { Btn, Fine, Hero, PageHead, Panel, PanelTitle, TextLink, Wrap, useUi } from '@/components/ui';
import { DBQ_URL, VERIFIED_LABEL, cfrUrl } from '@/data/common-ratings';
import { CHECKLISTS, EVIDENCE } from '@/data/rating-checks';
import { CONDITIONS, findCondition, levelOf, type Condition } from '@/data/rating-criteria';
import { causesOf, effectsOf, findNode, nodeForPage } from '@/data/secondary-links';
import { delta, money } from '@/lib/format';
import { F, R, type Palette } from '@/lib/theme';
import { useStyles, useTheme } from '@/lib/themeContext';
import { engine, meta, SITE_NAME, SITE_URL, useInputs } from '@/lib/site';

export function generateStaticParams() {
  return CONDITIONS.map((c) => ({ slug: c.slug }));
}

const NO_FAMILY = { married: false, aa: false, kids: 0, school: 0, parents: 0 };
const alone = (v: number) => engine.pay(v, NO_FAMILY).total;
const pct = (levels: number[]) => levels.map((l) => `${l}%`).join(', ').replace(/, ([^,]*)$/, levels.length > 2 ? ', or $1' : ' or $1');

const range = (levels: number[]) => (levels.length > 5 ? `${levels[0]}% to ${levels[levels.length - 1]}%` : pct(levels));

// Search snippet: fits Google's ~160 characters without cutting a word.
function describe(c: Condition) {
  const base = `How the VA rates ${c.phrase}: ${range(c.levels)} under diagnostic code ${c.dc}.`;
  for (const tail of [` What each rating requires in plain English, and what it pays in ${meta.year}.`, ` What each rating requires and ${meta.year} pay.`, ''])
    if ((base + tail).length <= 160) return base + tail;
  return base;
}

function faqFor(c: Condition): FaqItem[] {
  const max = Math.max(...c.levels);
  const items: FaqItem[] = [
    {
      q: `What is the VA rating for ${c.phrase}?`,
      a: c.levels.length === 1
        ? `${c.name} is rated **${max}%** under diagnostic code ${c.dc}. That’s the only rating the schedule allows.`
        : `${c.name} is rated ${pct(c.levels)} under diagnostic code ${c.dc} (38 CFR § ${c.cfr}). The highest schedular rating is **${max}%**.`,
    },
  ];
  if (max > 0) {
    items.push({
      q: `How much does a ${max}% rating pay in ${meta.year}?`,
      a: `If it were your only rating, ${max}% pays **${money(alone(max))} a month** for a veteran alone in ${meta.year}. With other ratings, the VA combines them first, so [use the calculator](/) to see your real total.`,
    });
  }
  items.push({ q: `How does the VA decide the rating for ${c.phrase}?`, a: c.what });
  return items;
}

export default function ConditionScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const c = findCondition(slug);
  if (!c) {
    return (
      <View>
        <PageHead title="Condition not found" noindex />
        <Wrap style={{ paddingVertical: 40 }}><TextLink href="/conditions">See all common VA ratings</TextLink></Wrap>
      </View>
    );
  }
  return <ConditionPage c={c} />;
}

function ConditionPage({ c }: { c: Condition }) {
  const { C } = useTheme();
  const st = useStyles(makeStyles);
  const ui = useUi();
  const year = meta.year;
  const max = Math.max(...c.levels);
  const faq = useMemo(() => faqFor(c), [c]);
  const related = CONDITIONS.filter((o) => o.system === c.system && o.slug !== c.slug);
  const path = `/conditions/${c.slug}`;

  // What each level would do to the visitor's own combined rating and pay.
  const { ratings, family } = useInputs();
  const has = ratings.length > 0;
  const now = useMemo(() => engine.summary(ratings, family), [ratings, family]);
  const impact = useMemo(() => c.levels.filter((l) => l > 0).map((l) => {
    const s = engine.summary([...ratings, { id: -1, v: l, limb: '' }], family);
    return { level: l, combined: s.combined, monthly: s.monthly, change: s.monthly - now.monthly };
  }), [c.levels, ratings, family, now.monthly]);

  return (
    <View>
      <PageHead
        title={`${c.short} VA Rating: Criteria & ${year} Pay (DC ${c.dc})`}
        description={describe(c)}
        type="article"
        crumbs={[['VA ratings by condition', '/conditions'], [c.short, path]]}
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: `${c.short} VA rating: criteria and ${year} pay`,
            url: SITE_URL + path,
            mainEntityOfPage: SITE_URL + path,
            dateModified: meta.lastUpdated,
            inLanguage: 'en-US',
            image: `${SITE_URL}/og.png`,
            author: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL + '/about' },
            publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL + '/', logo: { '@type': 'ImageObject', url: `${SITE_URL}/apple-touch-icon.png` } },
            citation: cfrUrl(c.cfr),
          },
          faqLd(faq),
        ]}
      />
      <Hero eyebrow={`VA rating guide · DC ${c.dc}`} title={`VA rating for ${c.phrase}`} lead={c.what} />

      <Wrap style={{ paddingVertical: 28, gap: 20 }}>
        <View style={st.facts}>
          <Fact label="Ratings allowed" value={c.levels.length === 1 ? `${max}% only` : `${Math.min(...c.levels)}% to ${max}%`} />
          <Fact label="Diagnostic code" value={c.dc} />
          <Fact label={`Max pay, ${year}`} value={max > 0 ? `${money(alone(max))}/mo` : '—'} sub="if it were your only rating" />
        </View>

        {CHECKLISTS[c.slug] ? (
          <RatingChecker list={CHECKLISTS[c.slug]} criteria={c.criteria} cfr={c.cfr} cfrHref={cfrUrl(c.cfr)} />
        ) : (
          <Panel>
            <PanelTitle sub={`From the VA rating schedule, 38 CFR § ${c.cfr}. Pay is ${year}, veteran alone, if it were your only rating.`}>What each rating requires</PanelTitle>
            {c.criteria.map(([label, text]) => {
              const v = levelOf(label);
              return (
                <View key={label} style={st.row}>
                  <View style={st.rowHead}>
                    <Text style={[st.level, v === max && st.levelMax]}>{label}</Text>
                    {v != null ? <Text style={st.pay}>{v > 0 ? `${money(alone(v))}/mo` : '$0, but service-connected'}</Text> : null}
                  </View>
                  <Text style={st.text}>{text}</Text>
                </View>
              );
            })}
            <TextLink href={cfrUrl(c.cfr)} style={{ marginTop: 12, fontSize: 15 }}>Read the full criteria: 38 CFR § {c.cfr} ↗</TextLink>
          </Panel>
        )}

        {EVIDENCE[c.slug] ? (
          <Panel>
            <PanelTitle sub="The rating is based on what your records and exam show. These are what usually make the case.">How to show the VA where you are</PanelTitle>
            <View style={{ gap: 10 }}>
              {EVIDENCE[c.slug].map((m) => (
                <View key={m} style={st.li}>
                  <View style={{ paddingTop: 4 }}><Icon name="check" size={17} color={C.green} /></View>
                  <Text style={[ui.body, { flex: 1, fontSize: 16 }]}>{m}</Text>
                </View>
              ))}
            </View>
            <Text style={[ui.body, { fontSize: 15, marginTop: 12 }]}>
              Examiners fill out a <TextLink href={DBQ_URL}>Disability Benefits Questionnaire (DBQ) ↗</TextLink> for each condition. Reading yours ahead of time shows exactly what they’ll measure. A free <TextLink href="https://www.va.gov/get-help-from-accredited-representative/">accredited VSO ↗</TextLink> can help you gather records.
            </Text>
          </Panel>
        ) : null}

        {c.more?.length ? (
          <Panel>
            <PanelTitle>Good to know</PanelTitle>
            <View style={{ gap: 10 }}>
              {[c.note, ...c.more].filter(Boolean).map((m) => (
                <View key={m} style={st.li}>
                  <Text style={st.bullet}>•</Text>
                  <Text style={[ui.body, { flex: 1, fontSize: 16 }]}>{m}</Text>
                </View>
              ))}
            </View>
          </Panel>
        ) : null}

        <SecondaryPanel slug={c.slug} />

        {impact.length ? (
          <View style={st.night}>
            <Text style={st.nightH} role="heading" aria-level={2}>What it would do to your rating</Text>
            <Text style={st.nightSub}>
              {has
                ? `You’re at ${now.combined}% (${money(now.monthly)}/mo). Adding this condition at each level:`
                : 'Add your current ratings on the calculator to see this for your own numbers. Shown here as your only rating:'}
            </Text>
            {impact.map((r) => (
              <View key={r.level} style={st.impactRow}>
                <Text style={st.impactL}>At {r.level}%</Text>
                <Text style={st.impactC}>{r.combined}% combined</Text>
                <Text style={st.impactM}>{money(r.monthly)}/mo</Text>
                {has ? <Text style={[st.impactD, { color: r.change > 0 ? C.gold : C.nightMuted }]}>{r.change > 0 ? delta(r.change) : 'no change'}</Text> : null}
              </View>
            ))}
            <Btn small href="/" label={has ? 'Change my ratings' : 'Add my ratings'} style={{ alignSelf: 'flex-start', marginTop: 14 }} />
          </View>
        ) : null}

        <Panel>
          <PanelTitle>Official sources</PanelTitle>
          <View style={{ gap: 8 }}>
            <TextLink href={cfrUrl(c.cfr)}>38 CFR § {c.cfr}: the rating criteria ↗</TextLink>
            <TextLink href={DBQ_URL}>VA exam forms (DBQs) examiners use ↗</TextLink>
            {c.va ? <TextLink href={c.va.href}>{c.va.label} ↗</TextLink> : null}
            <TextLink href="https://www.va.gov/disability/how-to-file-claim/">How to file a VA disability claim ↗</TextLink>
          </View>
        </Panel>
      </Wrap>

      <Faq band title={`${c.short} VA rating: common questions`} items={faq} />

      <Wrap style={{ paddingVertical: 32, gap: 14 }}>
        {related.length ? (
          <>
            <Text style={st.h2} role="heading" aria-level={2}>Related {c.system.toLowerCase()} ratings</Text>
            <View style={st.links}>
              {related.map((o) => <TextLink key={o.slug} href={`/conditions/${o.slug}`} style={st.chipLink}>{o.short} VA rating</TextLink>)}
            </View>
          </>
        ) : null}
        <View style={st.links}>
          <Btn kind="outline" small href="/conditions" label="All common VA ratings" />
          <Btn kind="outline" small href="/increase-rating" label="How to increase your rating" />
        </View>
        <Fine>
          Checked against 38 CFR Part 4 in {VERIFIED_LABEL}. This explains what the rating schedule says. It isn’t medical or legal advice and doesn’t predict your rating. Your official VA decision is what counts.
        </Fine>
      </Wrap>
    </View>
  );
}

function Fact({ label, value, sub }: { label: string; value: string; sub?: string }) {
  const st = useStyles(makeStyles);
  return (
    <View style={st.fact}>
      <Text style={st.factL}>{label}</Text>
      <Text style={st.factV}>{value}</Text>
      {sub ? <Text style={st.factS}>{sub}</Text> : null}
    </View>
  );
}

const makeStyles = (C: Palette) => StyleSheet.create({
  facts: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  fact: { flexGrow: 1, flexBasis: 180, backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: R, padding: 16, gap: 2 },
  factL: { fontFamily: F.monoSemi, fontSize: 12, color: C.muted2 },
  factV: { fontFamily: F.head, fontSize: 21, letterSpacing: -0.4, color: C.ink },
  factS: { fontFamily: F.body, fontSize: 13, color: C.muted2 },
  row: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.line, gap: 6 },
  rowHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' },
  level: { fontFamily: F.monoSemi, fontSize: 16, color: C.text, backgroundColor: C.row, borderRadius: 999, paddingVertical: 4, paddingHorizontal: 10, overflow: 'hidden' },
  levelMax: { backgroundColor: C.sel, color: C.white },
  pay: { fontFamily: F.mono, fontSize: 14, color: C.muted },
  text: { fontFamily: F.body, fontSize: 16, lineHeight: 24, color: C.text },
  li: { flexDirection: 'row', gap: 10 },
  bullet: { fontFamily: F.bodyBold, fontSize: 17, lineHeight: 26, color: C.gold },
  night: { backgroundColor: C.navy, borderRadius: R, padding: 22 },
  nightH: { fontFamily: F.headBold, fontSize: 19, letterSpacing: -0.4, color: C.white },
  nightSub: { fontFamily: F.body, fontSize: 15, lineHeight: 22, color: C.nightText, marginTop: 6, marginBottom: 8 },
  impactRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.nightLine },
  impactL: { fontFamily: F.headBold, fontSize: 15, color: C.white, width: 70 },
  impactC: { fontFamily: F.mono, fontSize: 15, color: C.nightText2, flexGrow: 1 },
  impactM: { fontFamily: F.monoSemi, fontSize: 15, color: C.white },
  impactD: { fontFamily: F.monoSemi, fontSize: 15, minWidth: 90, textAlign: 'right' },
  h2: { fontFamily: F.head, fontSize: 20, letterSpacing: -0.4, color: C.ink },
  links: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chipLink: { fontSize: 15, paddingVertical: 6 },
});

// Secondary conditions linked to this one, from the secondary conditions map.
function SecondaryPanel({ slug }: { slug: string }) {
  const ui = useUi();
  const node = nodeForPage(slug);
  if (!node) return null;
  const names = (ids: string[]) => ids.map((id) => findNode(id)?.name.toLowerCase() ?? id).join(', ');
  const leads = effectsOf(node.id).map((l) => l.to);
  const causes = causesOf(node.id).map((l) => l.from);
  return (
    <Panel>
      <PanelTitle>Secondary conditions</PanelTitle>
      <View style={{ gap: 8 }}>
        {leads.length ? <Text style={[ui.body, { fontSize: 16 }]}>Commonly claimed as secondary to {node.name.toLowerCase()}: {names(leads)}.</Text> : null}
        {causes.length ? <Text style={[ui.body, { fontSize: 16 }]}>{node.name} can be claimed as secondary to: {names(causes)}.</Text> : null}
        <TextLink href={`/secondary-conditions?c=${node.id}`} style={{ fontSize: 15 }}>See it on the secondary conditions map</TextLink>
      </View>
    </Panel>
  );
}

// VA ratings by condition: an A–Z directory of the condition pages, grouped by body system.
import { StyleSheet, Text, View } from 'react-native';
import { Fine, Hero, PageHead, TextLink, Wrap, useUi } from '@/components/ui';
import { BODY_SYSTEMS, RATING_SCHEDULE_URL, VERIFIED_LABEL } from '@/data/common-ratings';
import { CONDITIONS } from '@/data/rating-criteria';
import { F, R, type Palette } from '@/lib/theme';
import { useStyles } from '@/lib/themeContext';
import { meta, SITE_URL } from '@/lib/site';

export default function Conditions() {
  const st = useStyles(makeStyles);
  const ui = useUi();
  return (
    <View>
      <PageHead
        title={`VA Disability Ratings by Condition (${meta.year}): Criteria A–Z`}
        description="How the VA rates common conditions like tinnitus, PTSD, back pain, sleep apnea and migraines, with plain-English criteria for every rating level."
        crumbs={[['VA ratings by condition', '/conditions']]}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: 'VA disability ratings by condition',
          itemListElement: CONDITIONS.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: `${c.short} VA rating`, url: `${SITE_URL}/conditions/${c.slug}` })),
        }}
      />
      <Hero
        eyebrow="VA ratings by condition"
        title="How the VA rates common conditions"
        lead="What each rating level requires under the VA rating schedule, in plain English, with what it pays and what it would do to your combined rating."
      />
      <Wrap style={{ paddingVertical: 28, gap: 24 }}>
        {BODY_SYSTEMS.map((sys) => {
          const list = CONDITIONS.filter((c) => c.system === sys).sort((a, b) => a.short.localeCompare(b.short));
          if (!list.length) return null;
          return (
            <View key={sys} style={{ gap: 12 }}>
              <Text style={st.h2} role="heading" aria-level={2}>{sys}</Text>
              <View style={st.grid}>
                {list.map((c) => (
                  <View key={c.slug} style={st.card}>
                    <TextLink href={`/conditions/${c.slug}`} style={st.name}>{c.short} VA rating</TextLink>
                    <Text style={st.meta}>DC {c.dc} · {c.levels.length === 1 ? `${c.levels[0]}% only` : `${c.levels[0]}% to ${c.levels[c.levels.length - 1]}%`}</Text>
                    <Text style={st.what}>{c.what}</Text>
                  </View>
                ))}
              </View>
            </View>
          );
        })}
        <Text style={ui.body}>
          Don’t see your condition? Search the full <TextLink href={RATING_SCHEDULE_URL}>VA rating schedule (38 CFR Part 4) ↗</TextLink>, or see <TextLink href="/increase-rating">how to increase your rating</TextLink>.
        </Text>
        <Fine>Checked against 38 CFR Part 4 in {VERIFIED_LABEL}. General information, not medical or legal advice. Your official VA decision is what counts.</Fine>
      </Wrap>
    </View>
  );
}

const makeStyles = (C: Palette) => StyleSheet.create({
  h2: { fontFamily: F.head, fontSize: 20, letterSpacing: -0.4, color: C.ink },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  card: { flexGrow: 1, flexBasis: 280, backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: R, padding: 18, gap: 6 },
  name: { fontFamily: F.headBold, fontSize: 16 },
  meta: { fontFamily: F.mono, fontSize: 13, color: C.muted2 },
  what: { fontFamily: F.body, fontSize: 15, lineHeight: 22, color: C.muted },
});

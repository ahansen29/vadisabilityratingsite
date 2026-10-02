import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Article, useArticleStyles } from '@/components/ContentPage';
import { Blocks } from '@/components/Rich';
import { Btn, Fine, PageHead, TextLink } from '@/components/ui';
import { findGuide, guides, meta, SITE_NAME, SITE_URL } from '@/lib/site';
import { F, R, type Palette } from '@/lib/theme';
import { useStyles, useTheme } from '@/lib/themeContext';

// Pre-render one HTML page per guide.
export function generateStaticParams() {
  return guides.map((g) => ({ slug: g.slug }));
}

export default function GuideScreen() {
  const { C } = useTheme();
  const st = useStyles(makeStyles);
  const art = useArticleStyles();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const data = findGuide(slug);

  if (!data) {
    return (
      <Article>
        <PageHead title="Guide not found" noindex />
        <Text style={art.h1} role="heading" aria-level={1}>Guide not found</Text>
        <Text><TextLink href="/learn">See all guides</TextLink></Text>
      </Article>
    );
  }

  return (
    <View>
      <PageHead
        title={data.title}
        description={data.description}
        type="article"
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: data.title,
            description: data.description,
            url: `${SITE_URL}/learn/${data.slug}`,
            dateModified: meta.lastUpdated,
            image: `${SITE_URL}/og.png`,
            author: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL + '/' },
            publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL + '/' },
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Guides', item: `${SITE_URL}/learn` },
              { '@type': 'ListItem', position: 2, name: data.short, item: `${SITE_URL}/learn/${data.slug}` },
            ],
          },
        ]}
      />
      <Article>
        <Text style={st.eyebrow}><TextLink href="/learn" style={{ color: C.steel, fontFamily: F.monoSemi }}>GUIDES</TextLink></Text>
        <Text style={art.h1} role="heading" aria-level={1}>{data.title}</Text>
        <Blocks blocks={data.blocks} />
        <View style={st.cta}>
          <Text style={st.ctaText}>See it with your own numbers.</Text>
          <Btn href={data.cta.href} label={`${data.cta.label} →`} />
        </View>
        <Fine>Estimates only. Your official VA decision is what counts. See the <TextLink href="/disclaimer">disclaimer</TextLink>.</Fine>
      </Article>
    </View>
  );
}

const makeStyles = (C: Palette) => StyleSheet.create({
  eyebrow: { marginBottom: 10, fontSize: 13, letterSpacing: 1 },
  cta: { backgroundColor: C.navy, borderRadius: R, padding: 22, marginTop: 20, gap: 14, alignItems: 'flex-start' },
  ctaText: { fontFamily: F.headBold, fontSize: 20, color: C.white },
});

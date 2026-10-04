import { StyleSheet, Text, View } from 'react-native';
import { findPage } from '@/lib/site';
import { F, type Palette } from '@/lib/theme';
import { useStyles } from '@/lib/themeContext';
import { Blocks } from './Rich';
import { Hero, PageHead, Wrap } from './ui';

// About / Privacy / Disclaimer / Contact: copy comes from the API (Data/content.json).
export function ContentPage({ slug }: { slug: string }) {
  const art = useArticleStyles();
  const data = findPage(slug);
  if (!data) return null;
  return (
    <View>
      <PageHead title={data.title} description={data.description} />
      {data.hero ? <Hero eyebrow={data.hero.eyebrow} title={data.hero.title} lead={data.hero.lead} /> : null}
      <Article>
        {!data.hero ? <Text style={art.h1} role="heading" aria-level={1}>{data.title}</Text> : null}
        <Blocks blocks={data.blocks} />
      </Article>
    </View>
  );
}

export function Article({ children }: { children: React.ReactNode }) {
  return <Wrap style={{ maxWidth: 760, paddingVertical: 32 }}>{children}</Wrap>;
}

export const useArticleStyles = () => useStyles(makeArticle);

const makeArticle = (C: Palette) => StyleSheet.create({
  h1: { fontFamily: F.head, fontSize: 30, letterSpacing: -0.4, lineHeight: 37, color: C.ink, marginBottom: 18 },
});

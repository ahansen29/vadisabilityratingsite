import { View } from 'react-native';
import { CardLinks } from '@/components/CardLinks';
import { Hero, PageHead, Wrap } from '@/components/ui';
import { guides, useMeta } from '@/lib/site';
import { useTheme } from '@/lib/themeContext';

export default function Learn() {
  const { C } = useTheme();
  const meta = useMeta();
  const year = meta?.year ?? new Date().getFullYear();
  const data = guides;
  return (
    <View>
      <PageHead crumbs={[['Guides', '/learn']]} title="VA Disability Guides in Plain English" description="Short, plain-English guides on VA combined ratings, the bilateral factor, secondary claims, decision reviews, dependents, rates and living abroad." />
      <Hero eyebrow="Guides in plain English" title="How it all works" lead="Short guides with no jargon. Each one links to the matching tool." />
      <View style={{ backgroundColor: C.band, paddingVertical: 32 }}>
        <Wrap>
          {(
            <CardLinks
              cards={[
                ...data.map((g) => ({ href: `/learn/${g.slug}`, title: g.short, sub: g.blurb, cta: 'Read guide →' })),
                { href: '/combined-ratings-table', title: 'Combined ratings table', sub: 'The VA table for combining any two ratings.', cta: 'Open the table →' },
                { href: '/pay-rates', title: `${year} pay chart`, sub: 'Every rating and family combination.', cta: 'Open the chart →' },
              ]}
            />
          )}
        </Wrap>
      </View>
    </View>
  );
}

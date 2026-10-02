import { Text } from 'react-native';
import { Article, useArticleStyles } from '@/components/ContentPage';
import { Blocks } from '@/components/Rich';
import { PageHead } from '@/components/ui';

export default function NotFound() {
  const art = useArticleStyles();
  return (
    <Article>
      <PageHead title="Page not found" noindex />
      <Text style={art.h1} role="heading" aria-level={1}>Page not found</Text>
      <Blocks blocks={[{ type: 'p', text: 'That page doesn’t exist. Try the [calculator](/) or the [guides](/learn).' }]} />
    </Article>
  );
}

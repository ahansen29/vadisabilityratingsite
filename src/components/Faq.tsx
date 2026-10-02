// Questions people search for, answered on the page. The same list feeds FAQPage structured data
// (faqLd) so the visible text and what search engines read always match.
import { StyleSheet, Text, View } from 'react-native';
import { F, R, type Palette } from '@/lib/theme';
import { useStyles } from '@/lib/themeContext';
import { Inline } from './Rich';
import { Wrap } from './ui';

export type FaqItem = { q: string; a: string }; // a: supports **bold** and [text](/path)

const plain = (t: string) => t.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

export const faqLd = (items: FaqItem[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map((i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: plain(i.a) } })),
});

export function Faq({ title = 'Common questions', items, band }: { title?: string; items: FaqItem[]; band?: boolean }) {
  const st = useStyles(makeStyles);
  return (
    <View style={band ? st.band : undefined}>
      <Wrap style={{ paddingVertical: 36 }}>
        <Text style={st.h2} role="heading" aria-level={2}>{title}</Text>
        <View style={st.list}>
          {items.map((i) => (
            <View key={i.q} style={st.item}>
              <Text style={st.q} role="heading" aria-level={3}>{i.q}</Text>
              <Text style={st.a}><Inline text={i.a} /></Text>
            </View>
          ))}
        </View>
      </Wrap>
    </View>
  );
}

const makeStyles = (C: Palette) => StyleSheet.create({
  band: { backgroundColor: C.band },
  h2: { fontFamily: F.head, fontSize: 28, color: C.ink, marginBottom: 16 },
  list: { gap: 12 },
  item: { backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: R, padding: 20, gap: 6 },
  q: { fontFamily: F.headBold, fontSize: 19, lineHeight: 25, color: C.ink },
  a: { fontFamily: F.body, fontSize: 16, lineHeight: 25, color: C.muted },
});

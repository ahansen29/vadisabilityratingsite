import { Link, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { F, type Palette } from '@/lib/theme';
import { useStyles } from '@/lib/themeContext';

export type CardLink = { href: string; title: string; sub: string; cta: string };

export function CardLinks({ cards }: { cards: CardLink[] }) {
  const st = useStyles(makeStyles);
  return (
    <View style={st.cards}>
      {cards.map((c) => (
        <Link key={c.href} href={c.href as Href} asChild>
          <Pressable role="link" style={st.card}>
            <Text style={st.title}>{c.title}</Text>
            <Text style={st.sub}>{c.sub}</Text>
            <Text style={st.cta}>{c.cta.replace(/\s*→$/, '')}</Text>
          </Pressable>
        </Link>
      ))}
    </View>
  );
}

// Rule-topped entries rather than boxed cards: a question, a plain answer, and where it goes.
const makeStyles = (C: Palette) => StyleSheet.create({
  cards: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 32, rowGap: 8, marginTop: 6 },
  card: { flexGrow: 1, flexBasis: 220, borderTopWidth: 2, borderTopColor: C.ink, paddingTop: 14, paddingBottom: 18, gap: 6 },
  title: { fontFamily: F.head, fontSize: 20, letterSpacing: -0.4, lineHeight: 24, color: C.ink },
  sub: { fontFamily: F.body, fontSize: 16, lineHeight: 24, color: C.muted, flexGrow: 1 },
  cta: { fontFamily: F.bodySemi, fontSize: 16, color: C.steel, marginTop: 4, textDecorationLine: 'underline' },
});

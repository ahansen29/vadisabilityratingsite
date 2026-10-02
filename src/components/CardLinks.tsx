import { Link, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { F, R, type Palette } from '@/lib/theme';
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
            <Text style={st.cta}>{c.cta}</Text>
          </Pressable>
        </Link>
      ))}
    </View>
  );
}

const makeStyles = (C: Palette) => StyleSheet.create({
  cards: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginTop: 10 },
  card: { flexGrow: 1, flexBasis: 240, backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: R, padding: 20, gap: 6 },
  title: { fontFamily: F.headBold, fontSize: 18, color: C.ink },
  sub: { fontFamily: F.body, fontSize: 16, lineHeight: 24, color: C.muted, flexGrow: 1 },
  cta: { fontFamily: F.bodySemi, fontSize: 15, color: C.steel, marginTop: 8 },
});

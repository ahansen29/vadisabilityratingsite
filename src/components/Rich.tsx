import { Fragment } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Block } from '@/lib/site';
import { F, R, type Palette } from '@/lib/theme';
import { useStyles, useTheme } from '@/lib/themeContext';
import { TextLink } from './ui';

// Inline markup from content.json: **bold** and [text](/path).
export function Inline({ text }: { text: string }) {
  const { C } = useTheme();
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith('**') && p.endsWith('**')) return <Text key={i} style={{ fontFamily: F.bodyBold, color: C.text }}>{p.slice(2, -2)}</Text>;
        const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(p);
        if (link) return <TextLink key={i} href={link[2]}>{link[1]}</TextLink>;
        return <Fragment key={i}>{p}</Fragment>;
      })}
    </>
  );
}

export function Blocks({ blocks }: { blocks: Block[] }) {
  const { C } = useTheme();
  const st = useStyles(makeStyles);
  return (
    <View>
      {blocks.map((b, i) => {
        switch (b.type) {
          case 'h2':
            return <Text key={i} style={st.h2} role="heading" aria-level={2}>{b.text}</Text>;
          case 'ol':
          case 'ul':
            return (
              <View key={i} style={st.list} role="list">
                {(b.items ?? []).map((item, j) => (
                  <View key={j} style={st.li} role="listitem">
                    <Text style={st.bullet}>{b.type === 'ol' ? `${j + 1}.` : '•'}</Text>
                    <Text style={[st.p, { flex: 1, marginBottom: 0 }]}><Inline text={item} /></Text>
                  </View>
                ))}
              </View>
            );
          case 'callout':
            return <View key={i} style={st.callout}><Text style={[st.p, { marginBottom: 0 }]}><Inline text={b.text ?? ''} /></Text></View>;
          case 'todo':
            return <View key={i} style={st.todo}><Text style={[st.p, { marginBottom: 0, color: C.goldInk }]}><Inline text={b.text ?? ''} /></Text></View>;
          case 'fine':
            return <Text key={i} style={[st.p, { fontSize: 14, color: C.muted2 }]}><Inline text={b.text ?? ''} /></Text>;
          default:
            return <Text key={i} style={st.p}><Inline text={b.text ?? ''} /></Text>;
        }
      })}
    </View>
  );
}

const makeStyles = (C: Palette) => StyleSheet.create({
  p: { fontFamily: F.body, fontSize: 17, lineHeight: 27, color: C.text, marginBottom: 16 },
  h2: { fontFamily: F.headBold, fontSize: 24, lineHeight: 30, color: C.ink, marginTop: 14, marginBottom: 10 },
  list: { marginBottom: 16, gap: 8 },
  li: { flexDirection: 'row', gap: 10 },
  bullet: { fontFamily: F.monoSemi, fontSize: 16, lineHeight: 27, color: C.steel, minWidth: 18 },
  callout: { backgroundColor: C.band, borderLeftWidth: 4, borderLeftColor: C.steel, borderRadius: 8, padding: 16, marginVertical: 8 },
  todo: { backgroundColor: C.goldSoft, borderWidth: 1, borderStyle: 'dashed', borderColor: C.gold, borderRadius: R, padding: 16, marginVertical: 8 },
});

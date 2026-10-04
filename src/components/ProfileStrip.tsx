import { StyleSheet, Text, View } from 'react-native';
import type { Summary } from '@/engine/engine';
import { money } from '@/lib/format';
import { F, R, type Palette } from '@/lib/theme';
import { useStyles } from '@/lib/themeContext';
import { Btn, Wrap } from './ui';

// "Your numbers" strip shown above the tools that use the calculator's ratings.
export function ProfileStrip({ summary }: { summary: Summary | null }) {
  const st = useStyles(makeStyles);
  const has = !!summary?.hasRatings;
  return (
    <Wrap style={{ marginTop: 24 }}>
      <View style={st.box}>
        <View style={st.main}>
          <Text style={st.rating}>{has ? `${summary!.combined}%` : '—'}</Text>
          <View style={{ flexShrink: 1 }}>
            <Text style={st.pay}>{has ? `${money(summary!.monthly)}/month` : 'No ratings yet'}</Text>
            <Text style={st.fam}>{summary?.familyText || 'No dependents'}</Text>
          </View>
        </View>
        <Btn kind="outline" small href="/" label={has ? 'Change ratings or family' : 'Add your ratings'} />
      </View>
    </Wrap>
  );
}

const makeStyles = (C: Palette) => StyleSheet.create({
  box: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 14, backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: R, paddingVertical: 14, paddingHorizontal: 18 },
  main: { flexDirection: 'row', alignItems: 'center', gap: 16, flexShrink: 1 },
  rating: { fontFamily: F.head, fontSize: 28, letterSpacing: -0.4, color: C.ink },
  pay: { fontFamily: F.monoSemi, fontSize: 17, color: C.text },
  fam: { fontFamily: F.body, fontSize: 14, color: C.muted2 },
});

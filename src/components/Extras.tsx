// Shared pieces for the Extras tools: a number field, and the "your VA pay" picker
// (from the Calculator if the visitor entered ratings, otherwise pick a rating here).
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { money } from '@/lib/format';
import { engine, useSummary } from '@/lib/site';
import { TENS, useProfile } from '@/lib/profile';
import { F, R, type Palette } from '@/lib/theme';
import { useStyles, useTheme } from '@/lib/themeContext';

// Text the visitor typed -> a number ("$1,250.50" -> 1250.5). Empty or junk -> 0.
export const num = (s: string) => {
  const n = parseFloat(s.replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? n : 0;
};

export function NumField({ label, value, onChange, prefix, suffix, hint }: { label: string; value: string; onChange: (v: string) => void; prefix?: string; suffix?: string; hint?: string }) {
  const { C } = useTheme();
  const st = useStyles(makeStyles);
  return (
    <View style={st.field}>
      <Text style={st.label}>{label}</Text>
      <View style={st.box}>
        {prefix ? <Text style={st.affix}>{prefix}</Text> : null}
        <TextInput
          value={value}
          onChangeText={(t) => onChange(t.replace(/[^0-9.,]/g, ''))}
          keyboardType="decimal-pad"
          inputMode="decimal"
          placeholder="0"
          placeholderTextColor={C.muted2}
          style={st.input}
          aria-label={label}
        />
        {suffix ? <Text style={st.affix}>{suffix}</Text> : null}
      </View>
      {hint ? <Text style={st.hint}>{hint}</Text> : null}
    </View>
  );
}

// A labelled row for a Seg (button group) or anything else.
export function Group({ label, children }: { label: string; children: ReactNode }) {
  const st = useStyles(makeStyles);
  return (
    <View style={st.field}>
      <Text style={st.label}>{label}</Text>
      <View style={{ alignSelf: 'flex-start', maxWidth: '100%' }}>{children}</View>
    </View>
  );
}

// Monthly VA pay to use: the Calculator's result, unless the visitor picks a rating here.
export function useVaPay() {
  const summary = useSummary();
  const { family } = useProfile();
  const [picked, setPicked] = useState<number | null>(null);
  const fromCalc = summary.hasRatings && summary.combined >= 10 ? summary.combined : null;
  const rating = picked ?? fromCalc ?? 70;
  const monthly = picked == null && fromCalc ? summary.monthly : engine.pay(rating, family).total;
  return { rating, monthly, fromCalc: picked == null && !!fromCalc, setPicked };
}

export function VaPayPick({ va }: { va: ReturnType<typeof useVaPay> }) {
  const { C } = useTheme();
  const st = useStyles(makeStyles);
  return (
    <View style={st.field}>
      <Text style={st.label}>Your VA rating</Text>
      <View style={st.chips} role="radiogroup" aria-label="Your VA rating">
        {TENS.map((v) => (
          <Pressable key={v} onPress={() => va.setPicked(v)} role="radio" aria-checked={va.rating === v} style={[st.chip, va.rating === v && st.chipOn]}>
            <Text style={[st.chipText, va.rating === v && { color: C.white }]}>{v}%</Text>
          </Pressable>
        ))}
      </View>
      <Text style={st.hint}>
        {money(va.monthly)}/month in VA pay{va.fromCalc ? ', from your Calculator ratings and family.' : ' (veteran alone unless you added family in the Calculator).'}
      </Text>
    </View>
  );
}

// Styles for the result side, shared so both tools look the same.
export const useResultStyles = () => useStyles(makeResult);

const makeStyles = (C: Palette) => StyleSheet.create({
  field: { marginBottom: 16 },
  label: { fontFamily: F.bodySemi, fontSize: 15, color: C.muted, marginBottom: 6 },
  box: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: C.border, borderRadius: 12, paddingHorizontal: 14, backgroundColor: C.surface },
  affix: { fontFamily: F.monoSemi, fontSize: 16, color: C.muted2 },
  input: { flex: 1, minWidth: 0, paddingVertical: 12, fontFamily: F.monoSemi, fontSize: 17, color: C.text, outlineStyle: 'none' } as object,
  hint: { fontFamily: F.body, fontSize: 13, lineHeight: 18, color: C.muted2, marginTop: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { minWidth: 52, alignItems: 'center', paddingVertical: 7, paddingHorizontal: 8, borderRadius: 999, borderWidth: 1, borderColor: C.border, backgroundColor: C.surface },
  chipOn: { backgroundColor: C.sel, borderColor: C.sel },
  chipText: { fontFamily: F.headBold, fontSize: 13, color: C.ink },
});

const makeResult = (C: Palette) => StyleSheet.create({
  res: { backgroundColor: C.navy, borderRadius: R, padding: 24 },
  big: { fontFamily: F.head, fontSize: 37, letterSpacing: -1.2, color: C.gold, marginTop: 6 },
  sub: { fontFamily: F.mono, fontSize: 14, lineHeight: 20, color: C.nightText, marginBottom: 12 },
  line: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: C.nightLine },
  lineL: { fontFamily: F.body, fontSize: 14, color: C.nightText2, flexShrink: 1 },
  lineR: { fontFamily: F.mono, fontSize: 14, color: C.white },
  howHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
  howText: { fontFamily: F.bodySemi, fontSize: 15, color: C.sky },
});

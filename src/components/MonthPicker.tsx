// Drop-down month/year picker: tap the field, tap a year, tap a month. Value is "YYYY-MM".
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { F, type Palette } from '@/lib/theme';
import { useStyles, useTheme } from '@/lib/themeContext';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const parse = (s: string) => (/^\d{4}-\d{2}$/.test(s) ? { y: +s.slice(0, 4), m: +s.slice(5) - 1 } : null);
const key = (y: number, m: number) => `${y}-${String(m + 1).padStart(2, '0')}`;

export const monthName = (s: string) => {
  const p = parse(s);
  return p ? `${LONG[p.m]} ${p.y}` : '';
};

type Props = {
  label: string;
  value: string;
  onChange: (v: string) => void;
  min: string; // earliest selectable "YYYY-MM"
  max: string; // latest selectable "YYYY-MM"
  placeholder?: string;
};

export function MonthPicker({ label, value, onChange, min, max, placeholder = 'Select month and year' }: Props) {
  const { C } = useTheme();
  const st = useStyles(makeStyles);
  const [open, setOpen] = useState(false);
  const sel = parse(value);
  const lo = parse(min)!;
  const hi = parse(max)!;
  const [year, setYear] = useState(sel?.y ?? hi.y);
  const years = Array.from({ length: hi.y - lo.y + 1 }, (_, i) => lo.y + i);
  const allowed = (y: number, m: number) => key(y, m) >= min && key(y, m) <= max;

  const toggle = () => {
    if (!open) setYear(sel?.y ?? hi.y);
    setOpen((o) => !o);
  };

  return (
    <View>
      <Text style={st.label}>{label}</Text>
      <Pressable onPress={toggle} style={[st.field, open && st.fieldOpen]} role="button" aria-expanded={open} aria-label={`${label}: ${sel ? monthName(value) : 'not set'}. Change`}>
        <CalendarIcon />
        <Text style={[st.value, !sel && { color: C.muted2, fontFamily: F.body }]}>{sel ? monthName(value) : placeholder}</Text>
        <Text style={st.caret}>{open ? '▴' : '▾'}</Text>
      </Pressable>

      {open ? (
        <View style={st.panel}>
          <Text style={st.panelLabel}>YEAR</Text>
          <View style={st.years} role="radiogroup" aria-label={`${label}: year`}>
            {years.map((y) => {
              const on = y === year;
              return (
                <Pressable key={y} onPress={() => setYear(y)} role="radio" aria-checked={on} style={[st.yr, on && st.on]}>
                  <Text style={[st.yrText, on && { color: C.white }]}>{y}</Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={[st.panelLabel, { marginTop: 14 }]}>MONTH</Text>
          <View style={st.grid} role="radiogroup" aria-label={`${label}: month in ${year}`}>
            {MONTHS.map((name, m) => {
              const ok = allowed(year, m);
              const on = sel?.y === year && sel.m === m;
              return (
                <View key={name} style={st.cell}>
                  <Pressable
                    disabled={!ok}
                    onPress={() => { onChange(key(year, m)); setOpen(false); }}
                    role="radio"
                    aria-checked={on}
                    aria-label={`${LONG[m]} ${year}`}
                    style={[st.mo, on && st.on, !ok && st.moOff]}
                  >
                    <Text style={[st.moText, on && { color: C.white }, !ok && { color: C.border }]}>{name}</Text>
                  </Pressable>
                </View>
              );
            })}
          </View>
        </View>
      ) : null}
    </View>
  );
}

function CalendarIcon() {
  const { C } = useTheme();
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" aria-hidden>
      <Rect x={3} y={5} width={18} height={16} rx={2} stroke={C.steel} strokeWidth={2} fill="none" />
      <Path d="M3 10h18M8 3v4M16 3v4" stroke={C.steel} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

const makeStyles = (C: Palette) => StyleSheet.create({
  label: { fontFamily: F.bodySemi, fontSize: 14, color: C.muted, marginBottom: 6, marginTop: 4 },
  field: { flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'flex-start', minWidth: 240, backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: 8, paddingVertical: 11, paddingHorizontal: 12 },
  fieldOpen: { borderColor: C.steel, borderWidth: 2, paddingVertical: 10, paddingHorizontal: 11 },
  value: { flex: 1, fontFamily: F.bodySemi, fontSize: 17, color: C.text },
  caret: { fontSize: 14, color: C.steel },
  panel: { marginTop: 6, backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: 10, padding: 14, maxWidth: 360, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 3 },
  panelLabel: { fontFamily: F.monoSemi, fontSize: 11, letterSpacing: 1, color: C.muted2, marginBottom: 8 },
  years: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  yr: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, borderWidth: 1, borderColor: C.border },
  yrText: { fontFamily: F.headBold, fontSize: 15, color: C.ink },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -3, rowGap: 6 },
  cell: { width: '25%', paddingHorizontal: 3 },
  mo: { paddingVertical: 10, borderRadius: 8, borderWidth: 1, borderColor: C.border, alignItems: 'center' },
  moOff: { backgroundColor: C.row, borderColor: C.row },
  moText: { fontFamily: F.bodySemi, fontSize: 15, color: C.text },
  on: { backgroundColor: C.sel, borderColor: C.sel },
});

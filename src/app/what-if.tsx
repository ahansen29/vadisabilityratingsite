// What-if pay calculator: a sandbox copy of your ratings and family. Change anything on this page and see
// your pay now vs. the what-if side by side. Nothing here touches the calculator unless you choose to save it.
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useShell } from '@/components/Shell';
import { Btn, Fine, Hero, MonoLabel, Pad, PadGrid, PageHead, Panel, PanelTitle, Seg, Stepper, Wrap, useUi } from '@/components/ui';
import { cleanRatings, familyText } from '@/engine/engine';
import { delta, money } from '@/lib/format';
import { LIMBS, MAX_RATINGS, TENS, familyOf, useProfile, type Profile } from '@/lib/profile';
import { F, R, WIDE, type Palette } from '@/lib/theme';
import { useViewportWidth } from '@/lib/device';
import { useStyles, useTheme } from '@/lib/themeContext';
import { engine } from '@/lib/site';

const totals = (p: Profile) => engine.summary(cleanRatings(p.ratings), familyOf(p));

export default function WhatIf() {
  const { C } = useTheme();
  const st = useStyles(makeStyles);
  const ui = useUi();
  const { profile, update } = useProfile();
  const width = useViewportWidth();
  const wide = width != null && width >= WIDE;
  const { setBottomBar } = useShell();

  // null = no edits yet, so the sandbox follows your saved numbers (they load just after the page appears).
  const [edit, setEdit] = useState<Profile | null>(null);
  const sim = edit ?? profile;
  const change = (fn: (s: Profile) => Profile) => setEdit(fn(sim));
  const [saved, setSaved] = useState(false);

  const now = useMemo(() => totals(profile), [profile]);
  const then = useMemo(() => totals(sim), [sim]);
  const diff = then.monthly - now.monthly;
  const changed = edit != null && JSON.stringify(stripIds(edit)) !== JSON.stringify(stripIds(profile));
  const diffColor = diff > 0 ? C.nightGreen : diff < 0 ? C.nightRed : C.nightText;

  // Quick one-tap answers, computed from the what-if numbers.
  const quick = useMemo(() => engine.whatIf(cleanRatings(sim.ratings), familyOf(sim), 10).cards.filter((c) => !c.title.startsWith('Add a new')), [sim]);

  // Phones: keep the difference pinned to the bottom while editing.
  useEffect(() => {
    if (wide || !changed) { setBottomBar(null); return; }
    setBottomBar(
      <View style={st.barRow}>
        <Text style={st.barText}>
          <Text style={{ fontFamily: F.head, fontSize: 20, color: C.gold }}>{now.combined}% → {then.combined}% </Text>
          <Text style={{ fontFamily: F.monoSemi, color: diffColor }}>{delta(diff)}/mo</Text>
        </Text>
      </View>,
    );
  }, [wide, changed, now.combined, then.combined, diff, diffColor, setBottomBar, st, C]);
  useEffect(() => () => setBottomBar(null), [setBottomBar]);

  const step = (id: number, by: number) => change((s) => ({ ...s, ratings: s.ratings.map((r) => (r.id === id ? { ...r, v: Math.min(100, Math.max(10, r.v + by)) } : r)) }));
  const remove = (id: number) => change((s) => ({ ...s, ratings: s.ratings.filter((r) => r.id !== id) }));
  const add = (v: number) => change((s) => (s.ratings.length >= MAX_RATINGS ? s : { ...s, ratings: [...s.ratings, { id: s.nid, v, limb: '' }], nid: s.nid + 1 }));
  const reset = () => { setEdit(null); setSaved(false); };
  const save = () => { update(() => sim); setEdit(null); setSaved(true); };

  const compare = (
    <View style={st.res} aria-live="polite" aria-label="Now compared with what-if">
      <View style={st.cols}>
        <View style={st.col}>
          <MonoLabel night>NOW</MonoLabel>
          <Text style={st.bigNow}>{now.combined}%</Text>
          <Text style={st.payNow}>{money(now.monthly)}<Text style={st.unit}>/mo</Text></Text>
        </View>
        <Text style={st.arrow} aria-hidden>→</Text>
        <View style={st.col}>
          <MonoLabel night>WHAT-IF</MonoLabel>
          <Text style={st.big}>{then.combined}%</Text>
          <Text style={st.pay}>{money(then.monthly)}<Text style={st.unit}>/mo</Text></Text>
        </View>
      </View>
      <View style={st.diffBox}>
        <Text style={st.diffL}>Difference</Text>
        <Text style={[st.diff, { color: diffColor }]}>{diff === 0 ? 'No change' : `${delta(diff)} /month`}</Text>
        {diff !== 0 ? <Text style={st.diffYear}>{delta(diff * 12)} per year</Text> : null}
        <Text style={st.exact}>Exact VA math: {now.exact} → {then.exact}</Text>
        {then.combined > 0 && then.combined < 30 && (sim.married || sim.kids + sim.school + sim.parents > 0) ? <Text style={st.goldNote}>Family amounts start at 30%.</Text> : null}
      </View>
      {changed ? (
        <View style={st.actions}>
          <Btn small label="Use these as my numbers" onPress={save} style={{ flexGrow: 1 }} />
          <Btn small kind="ghost" label="Reset" onPress={reset} />
        </View>
      ) : (
        <Text style={st.hint}>{saved ? 'Saved. Every tool now uses these numbers.' : 'Change anything on this page. Your calculator stays the same unless you save.'}</Text>
      )}
    </View>
  );

  const editor = (
    <View style={{ gap: 20, flex: wide ? 1 : undefined }}>
      <Panel>
        <PanelTitle sub="Raise or lower a rating with − and +, remove one, or add a new condition.">Your ratings in this what-if</PanelTitle>
        {sim.ratings.length === 0 ? <Text style={[ui.body, { marginBottom: 12 }]}>No ratings yet. Add one below, or enter your real ratings on the calculator.</Text> : null}
        {sim.ratings.map((r, i) => {
          const orig = profile.ratings.find((o) => o.id === r.id);
          const tag = !orig ? 'NEW' : orig.v !== r.v ? `WAS ${orig.v}%` : null;
          return (
            <View key={r.id} style={st.row}>
              <Text style={st.num}>{String(i + 1).padStart(2, '0')}</Text>
              <View style={{ flex: 1, gap: 2 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <Text style={st.val}>{r.v}%</Text>
                  {tag ? <Text style={st.tag}>{tag}</Text> : null}
                </View>
                {r.limb ? <Text style={st.limb}>{LIMBS[r.limb]}</Text> : null}
              </View>
              <View style={st.stepper}>
                <Pressable style={st.stepBtn} onPress={() => step(r.id, -10)} disabled={r.v <= 10} role="button" aria-label={`Lower rating ${i + 1} by 10%`}>
                  <Text style={[st.sign, r.v <= 10 && { color: C.border }]}>−</Text>
                </Pressable>
                <Pressable style={st.stepBtn} onPress={() => step(r.id, 10)} disabled={r.v >= 100} role="button" aria-label={`Raise rating ${i + 1} by 10%`}>
                  <Text style={[st.sign, r.v >= 100 && { color: C.border }]}>+</Text>
                </Pressable>
              </View>
              <Pressable onPress={() => remove(r.id)} style={st.x} role="button" aria-label={`Remove ${r.v}% rating`}>
                <Text style={st.xText}>Remove</Text>
              </Pressable>
            </View>
          );
        })}
        <Text style={st.addLabel}>Add a new condition rated…</Text>
        <PadGrid cols={5} gap={8}>
          {TENS.map((v) => <Pad key={v} small label={`${v}%`} onPress={() => add(v)} a11y={`Add a new ${v}% condition to the what-if`} />)}
        </PadGrid>
      </Panel>

      <Panel>
        <PanelTitle sub={familyText(familyOf(sim)) || 'No dependents'}>Family in this what-if</PanelTitle>
        <FamRow label="Married?">
          <Seg label="Married" options={[[false, 'No'], [true, 'Yes']]} value={sim.married} onChange={(m) => change((s) => ({ ...s, married: m, aa: m ? s.aa : false }))} />
        </FamRow>
        {sim.married ? (
          <FamRow label="Spouse needs Aid & Attendance?">
            <Seg label="Spouse Aid and Attendance" options={[[false, 'No'], [true, 'Yes']]} value={sim.aa} onChange={(aa) => change((s) => ({ ...s, aa }))} />
          </FamRow>
        ) : null}
        <FamRow label="Children under 18">
          <Stepper label="Children under 18" value={sim.kids} onChange={(kids) => change((s) => ({ ...s, kids }))} />
        </FamRow>
        <FamRow label="Children 18–23 in school">
          <Stepper label="Children 18 to 23 in school" value={sim.school} onChange={(school) => change((s) => ({ ...s, school }))} />
        </FamRow>
        <FamRow label="Dependent parents" last>
          <Seg label="Dependent parents" options={[[0, '0'], [1, '1'], [2, '2']]} value={sim.parents} onChange={(parents) => change((s) => ({ ...s, parents }))} />
        </FamRow>
      </Panel>
    </View>
  );

  return (
    <View>
      <PageHead title="VA What-If Pay Calculator: Dependents, New Conditions, Rating Changes" description="Change your VA ratings or family right on the page and see your monthly pay now vs. the what-if, side by side." />
      <Hero eyebrow="What-if pay calculator" title="What if something changes?" lead="Raise a rating, add a condition, add a child. See your pay now and after, side by side." />
      <Wrap style={[{ paddingVertical: 28, gap: 24 }, wide && { flexDirection: 'row', alignItems: 'flex-start' }]}>
        {wide ? editor : compare}
        {wide ? <View style={{ width: 380, gap: 20 }}>{compare}</View> : editor}
      </Wrap>
      {quick.length ? (
        <Wrap style={{ paddingBottom: 36, gap: 14 }}>
          <Text style={st.h2} role="heading" aria-level={2}>Quick answers from here</Text>
          <Text style={ui.body}>One change at a time, starting from the what-if numbers above.</Text>
          <View style={st.grid}>
            {quick.map((c) => {
              const color = c.monthly > 0 ? C.green : c.monthly < 0 ? C.red : C.muted2;
              return (
                <View key={c.title} style={[st.card, { borderLeftColor: color }]}>
                  <Text style={st.title}>{c.title}</Text>
                  <Text style={[st.month, { color }]}>{delta(c.monthly)}<Text style={st.cardUnit}> /month</Text></Text>
                  <Text style={st.year}>{delta(c.yearly)} per year</Text>
                  <Text style={st.sub}>{c.sub}</Text>
                </View>
              );
            })}
          </View>
          <Fine>Estimates from the current VA rate table. Your official VA decision governs your benefits.</Fine>
        </Wrap>
      ) : null}
    </View>
  );
}

// Ids differ between copies of the same ratings, so compare values only.
const stripIds = (p: Profile) => ({ ...familyOf(p), ratings: p.ratings.map((r) => [r.v, r.limb]) });

function FamRow({ label, children, last }: { label: string; children: React.ReactNode; last?: boolean }) {
  const st = useStyles(makeStyles);
  return (
    <View style={[st.famRow, last && { borderBottomWidth: 0 }]}>
      <Text style={st.famLabel}>{label}</Text>
      {children}
    </View>
  );
}

const makeStyles = (C: Palette) => StyleSheet.create({
  res: { backgroundColor: C.navy, borderRadius: R, padding: 22 },
  cols: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  col: { flex: 1, gap: 2 },
  arrow: { fontFamily: F.head, fontSize: 28, color: C.nightMuted },
  bigNow: { fontFamily: F.head, fontSize: 44, lineHeight: 50, color: C.nightText2 },
  big: { fontFamily: F.head, fontSize: 56, lineHeight: 62, color: C.gold },
  payNow: { fontFamily: F.monoSemi, fontSize: 17, color: C.nightText2 },
  pay: { fontFamily: F.monoSemi, fontSize: 19, color: C.white },
  unit: { fontFamily: F.body, fontSize: 13, color: C.nightMuted },
  diffBox: { marginTop: 18, paddingTop: 16, borderTopWidth: 1, borderTopColor: C.nightLine, gap: 2 },
  diffL: { fontFamily: F.body, fontSize: 13, color: C.nightMuted },
  diff: { fontFamily: F.monoSemi, fontSize: 28 },
  diffYear: { fontFamily: F.mono, fontSize: 15, color: C.nightText2 },
  exact: { fontFamily: F.mono, fontSize: 13, color: C.nightMuted, marginTop: 8 },
  goldNote: { fontFamily: F.body, fontSize: 14, color: C.gold, marginTop: 6 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 18 },
  hint: { fontFamily: F.body, fontSize: 14, lineHeight: 20, color: C.nightText, marginTop: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.row, borderRadius: 10, paddingVertical: 8, paddingHorizontal: 12, marginBottom: 8 },
  num: { fontFamily: F.mono, fontSize: 13, color: C.muted2 },
  val: { fontFamily: F.head, fontSize: 22, color: C.ink },
  tag: { fontFamily: F.monoSemi, fontSize: 11, letterSpacing: 0.8, color: C.goldInk, backgroundColor: C.goldSoft, paddingVertical: 3, paddingHorizontal: 7, borderRadius: 5, overflow: 'hidden' },
  limb: { fontFamily: F.body, fontSize: 13, color: C.muted2 },
  stepper: { flexDirection: 'row', borderWidth: 1, borderColor: C.border, borderRadius: 10, backgroundColor: C.surface },
  stepBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  sign: { fontFamily: F.bodyBold, fontSize: 22, color: C.steel },
  x: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 4 },
  xText: { fontFamily: F.bodySemi, fontSize: 14, color: C.red },
  addLabel: { fontFamily: F.bodySemi, fontSize: 15, color: C.text, marginTop: 10, marginBottom: 10 },
  famRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.line },
  famLabel: { fontFamily: F.bodySemi, fontSize: 17, color: C.text, flex: 1, minWidth: 160 },
  barRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  barText: { flexShrink: 1 },
  h2: { fontFamily: F.head, fontSize: 26, color: C.ink },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  card: { flexGrow: 1, flexBasis: 260, backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderLeftWidth: 5, borderRadius: R, padding: 18, gap: 4 },
  title: { fontFamily: F.headBold, fontSize: 18, color: C.ink },
  month: { fontFamily: F.monoSemi, fontSize: 24, marginTop: 4 },
  cardUnit: { fontFamily: F.body, fontSize: 14, color: C.muted2 },
  year: { fontFamily: F.mono, fontSize: 14, color: C.muted },
  sub: { fontFamily: F.body, fontSize: 15, color: C.muted2, marginTop: 4 },
});

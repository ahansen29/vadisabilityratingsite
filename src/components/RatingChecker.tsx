// "Which rating do my symptoms match?" Check what's true for you; see the level the rating schedule
// describes, what the next level requires, and what it would pay. Nothing is saved.
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Checklist } from '@/data/rating-checks';
import { money } from '@/lib/format';
import { WIDE, F, R, type Palette } from '@/lib/theme';
import { useViewportWidth } from '@/lib/device';
import { useStyles, useTheme } from '@/lib/themeContext';
import { Icon } from './Icon';
import { engine, useInputs } from '@/lib/site';
import { useShell } from './Shell';
import { Btn, PanelTitle, TextLink } from './ui';

const NO_FAMILY = { married: false, aa: false, kids: 0, school: 0, parents: 0 };

type Props = { list: Checklist; criteria: [string, string][]; cfr: string; cfrHref: string };

export function RatingChecker({ list, criteria, cfr, cfrHref }: Props) {
  const { C } = useTheme();
  const st = useStyles(makeStyles);
  const [on, setOn] = useState<Set<string>>(new Set());
  const toggle = (id: string) => setOn((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const byId = useMemo(() => new Map(list.items.map((i) => [i.id, i])), [list]);
  const textFor = (pct: number) => criteria.find(([l]) => l === `${pct}%`)?.[1];

  // Show each item once, under the first level that uses it ("about you" items first).
  const groups = useMemo(() => {
    const seen = new Set(list.top ?? []);
    return list.levels.map((lv) => {
      const ids = lv.ways.flat().filter((id) => !seen.has(id) && (seen.add(id), true));
      return { pct: lv.pct, ids };
    });
  }, [list]);

  const result = useMemo(() => {
    const met = (ways: string[][]) => ways.some((w) => w.every((id) => on.has(id)));
    const hit = [...list.levels].reverse().find((lv) => met(lv.ways));
    const base = hit?.pct ?? null;
    const bonus = base != null && list.bonus && on.has(list.bonus.id) ? list.bonus.add : 0;
    const level = base == null ? null : Math.min(100, base + bonus);
    const next = list.levels.find((lv) => lv.pct > (level ?? -1) && !met(lv.ways));
    // For the next level, the way that needs the fewest more boxes.
    let need: { all: boolean; texts: string[] } | null = null;
    if (next) {
      const missing = next.ways.map((w) => w.filter((id) => !on.has(id)));
      const singles = next.ways.every((w) => w.length === 1);
      if (singles) need = { all: false, texts: next.ways.map((w) => byId.get(w[0])!.text) };
      else {
        const best = missing.reduce((a, b) => (b.length < a.length ? b : a));
        need = { all: true, texts: best.map((id) => byId.get(id)!.text) };
      }
    }
    return { level, base, bonus, next, need };
  }, [on, list, byId]);

  // With the visitor's other ratings, if they've entered any.
  const { ratings, family } = useInputs();
  const now = useMemo(() => engine.summary(ratings, family), [ratings, family]);
  const withMine = result.level ? engine.summary([...ratings, { id: -1, v: result.level, limb: '' }], family) : null;
  const crisis = list.crisis?.some((id) => on.has(id));

  // Phones: keep the match pinned to the bottom while checking boxes.
  const width = useViewportWidth();
  const wide = width != null && width >= WIDE;
  const { setBottomBar } = useShell();
  useEffect(() => {
    if (wide || on.size === 0) { setBottomBar(null); return; }
    setBottomBar(
      <Text style={st.bar}>
        {result.level == null ? 'No level matched yet' : <>Matches <Text style={{ color: C.gold, fontFamily: F.head }}>{result.level}%</Text>{result.level > 0 ? ` · ${money(engine.pay(result.level, NO_FAMILY).total)}/mo alone` : ''}</>}
      </Text>,
    );
  }, [wide, on.size, result.level, setBottomBar, st, C]);
  useEffect(() => () => setBottomBar(null), [setBottomBar]);

  return (
    <View style={{ gap: 16 }}>
      <View style={st.panel}>
        <PanelTitle sub={list.intro}>Which rating do your symptoms match?</PanelTitle>
        <Text style={st.honest}>Check only what’s true for you. Each line comes from the VA rating schedule, 38 CFR § {cfr}.</Text>

        {list.top?.length ? (
          <View style={st.group}>
            <Text style={st.aboutH}>About you</Text>
            {list.top.map((id) => <Check key={id} text={byId.get(id)!.text} on={on.has(id)} onPress={() => toggle(id)} />)}
          </View>
        ) : null}

        {groups.map((g) => {
          const met = result.base === g.pct;
          return (
            <View key={g.pct} style={[st.group, met && st.groupMet]}>
              <View style={st.groupHead}>
                <Text style={[st.level, met && st.levelMet]}>{g.pct}%</Text>
                <Text style={st.pay}>{g.pct > 0 ? `${money(engine.pay(g.pct, NO_FAMILY).total)}/mo alone` : '$0, but service-connected'}</Text>
                {met ? <Text style={st.matchTag}>Your match</Text> : null}
              </View>
              {textFor(g.pct) ? <Text style={st.req}>{textFor(g.pct)}</Text> : null}
              {g.ids.map((id) => <Check key={id} text={byId.get(id)!.text} on={on.has(id)} onPress={() => toggle(id)} />)}
            </View>
          );
        })}
        <TextLink href={cfrHref} style={{ marginTop: 14, fontSize: 15 }}>Read the full criteria: 38 CFR § {cfr} ↗</TextLink>
      </View>

      {crisis ? (
        <View style={st.crisis} role="alert">
          <Text style={st.crisisH}>You don’t have to go through this alone.</Text>
          <Text style={st.crisisT}>
            Veterans Crisis Line: <Text style={{ fontFamily: F.bodyBold }}>dial 988, then press 1</Text>, or text <Text style={{ fontFamily: F.bodyBold }}>838255</Text>. Free, confidential, 24/7.{' '}
            <TextLink href="https://www.veteranscrisisline.net/" style={{ color: C.white }}>Chat online ↗</TextLink>
          </Text>
        </View>
      ) : null}

      <View style={st.res} aria-live="polite">
        {on.size === 0 ? (
          <Text style={st.resText}>Check the lines that are true for you to see which rating level they match and what the next level requires.</Text>
        ) : result.level == null ? (
          <Text style={st.resText}>What you’ve checked doesn’t match a full level yet. Some levels need more than one thing to be true.</Text>
        ) : (
          <>
            <Text style={st.resLabel}>{list.examples ? 'Closest description' : 'Matches the criteria for'}</Text>
            <Text style={st.big}>{result.level}%</Text>
            {result.bonus ? <Text style={st.resText}>{result.base}% {list.bonus!.text}.</Text> : null}
            {list.examples ? <Text style={st.resText}>Your checked symptoms appear in the {result.base}% description. The VA weighs how much all your symptoms affect work and relationships, so the decision can differ.</Text> : null}
            <Text style={st.resText}>
              {result.level > 0 ? `${money(engine.pay(result.level, NO_FAMILY).total)} a month if it were your only rating.` : 'A 0% rating pays nothing but makes the condition service-connected, so it can be increased later.'}
              {withMine && ratings.length ? ` With your other ratings: ${withMine.combined}% combined, ${money(withMine.monthly)}/mo (now ${now.combined}%, ${money(now.monthly)}/mo).` : ''}
            </Text>
          </>
        )}
        {on.size > 0 && result.next && result.need ? (
          <View style={st.next}>
            <Text style={st.nextH}>
              {list.examples
                ? `The ${result.next.pct}% description lists symptoms such as:`
                : `To meet ${result.next.pct}%, the schedule requires ${result.need.all ? 'all of these' : 'any one of these'}:`}
            </Text>
            {result.need.texts.map((t) => <Text key={t} style={st.nextItem}>• {t}</Text>)}
            {list.examples ? <Text style={[st.nextItem, { marginTop: 6, color: C.nightMuted }]}>The VA rates the overall effect on your work and relationships, not any single symptom.</Text> : null}
          </View>
        ) : null}
        {on.size > 0 && result.level != null && !result.next ? <Text style={[st.resText, { marginTop: 10 }]}>That’s the highest level for this condition.</Text> : null}
        {on.size > 0 ? (
          <View style={st.actions}>
            <Btn small href="/increase-rating" label="How to file for an increase" />
            <Btn small kind="ghost" label="Clear" onPress={() => setOn(new Set())} />
          </View>
        ) : null}
        <Text style={st.fine}>This shows what the rating schedule says about what you checked. It isn’t a prediction: the examiner and the VA decide, based on your records and exam.</Text>
      </View>
    </View>
  );
}

function Check({ text, on, onPress }: { text: string; on: boolean; onPress: () => void }) {
  const st = useStyles(makeStyles);
  const { C } = useTheme();
  return (
    <Pressable onPress={onPress} role="checkbox" aria-checked={on} style={({ pressed }) => [st.check, on && st.checkOn, pressed && { opacity: 0.8 }]}>
      <View style={[st.box, on && st.boxOn]}>{on ? <Icon name="check" size={15} color={C.scheme === 'dark' ? C.bg : C.white} /> : null}</View>
      <Text style={st.checkText}>{text}</Text>
    </Pressable>
  );
}

const makeStyles = (C: Palette) => StyleSheet.create({
  panel: { backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: R, padding: 22 },
  honest: { fontFamily: F.bodySemi, fontSize: 14, lineHeight: 20, color: C.muted2, marginBottom: 6 },
  group: { borderTopWidth: 1, borderTopColor: C.line, paddingTop: 14, marginTop: 14, gap: 8, borderRadius: 12 },
  groupMet: { backgroundColor: C.goldSoft, borderTopColor: 'transparent', paddingHorizontal: 12, paddingBottom: 12 },
  groupHead: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  aboutH: { fontFamily: F.monoSemi, fontSize: 12, color: C.muted2 },
  level: { fontFamily: F.head, fontSize: 18, color: C.white, backgroundColor: C.sel, borderRadius: 999, paddingVertical: 3, paddingHorizontal: 10, overflow: 'hidden' },
  levelMet: { backgroundColor: C.brand, color: C.onBrand },
  pay: { fontFamily: F.mono, fontSize: 14, color: C.muted },
  matchTag: { fontFamily: F.monoSemi, fontSize: 11, color: C.goldInk },
  req: { fontFamily: F.body, fontSize: 15, lineHeight: 22, color: C.muted },
  check: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 12, borderWidth: 1, borderColor: C.border, backgroundColor: C.surface, minHeight: 48 },
  checkOn: { borderColor: C.steel, backgroundColor: C.row },
  box: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: C.steel, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  boxOn: { backgroundColor: C.steel },
  tick: { color: C.white, fontFamily: F.bodyBold, fontSize: 15, lineHeight: 18 },
  checkText: { flex: 1, fontFamily: F.body, fontSize: 16, lineHeight: 23, color: C.text },
  crisis: { backgroundColor: C.red, borderRadius: R, padding: 18, gap: 6 },
  crisisH: { fontFamily: F.headBold, fontSize: 16, color: C.white },
  crisisT: { fontFamily: F.body, fontSize: 16, lineHeight: 24, color: C.white },
  res: { backgroundColor: C.navy, borderRadius: R, padding: 22 },
  resLabel: { fontFamily: F.monoSemi, fontSize: 12, color: C.nightMuted },
  big: { fontFamily: F.head, fontSize: 50, letterSpacing: -1.2, lineHeight: 55, color: C.gold },
  resText: { fontFamily: F.body, fontSize: 16, lineHeight: 24, color: C.nightText2, marginTop: 4 },
  next: { backgroundColor: C.nightCard, borderRadius: 12, padding: 16, marginTop: 16, gap: 6 },
  nextH: { fontFamily: F.headBold, fontSize: 15, color: C.white },
  nextItem: { fontFamily: F.body, fontSize: 15, lineHeight: 22, color: C.nightText },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 16 },
  fine: { fontFamily: F.body, fontSize: 13, lineHeight: 19, color: C.nightMuted, marginTop: 14 },
  bar: { fontFamily: F.bodySemi, fontSize: 17, color: C.white, textAlign: 'center' },
});

// Secondary conditions map: pick a condition, see what can cause it and what it can lead to.
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useShell } from '@/components/Shell';
import { Btn, Fine, Hero, PageHead, Panel, PanelTitle, TextLink, Wrap, useUi } from '@/components/ui';
import { causesOf, DEFAULT_NODE, effectsOf, findNode, MAP_NODES, NODE_NOTES, POPULAR, searchNodes, STRENGTH, type SecondaryLink, type Strength } from '@/data/secondary-links';
import { useViewportWidth } from '@/lib/device';
import { toolLd } from '@/lib/site';
import { F, R, type Palette } from '@/lib/theme';
import { useStyles, useTheme } from '@/lib/themeContext';

// Diagram geometry: chips have a fixed height so every line can be placed without measuring.
const CHIP_H = 64;
const GAP = 12;
const WIDE_MIN = 640; // narrower than this, the map is a stacked list
const COMPACT = 760; // narrower than this, the picker starts with the most common conditions only

const keyOf = (l: SecondaryLink) => `${l.from}>${l.to}`;
const nameOf = (id: string) => findNode(id)?.name ?? id;

function useLineStyle() {
  const { C } = useTheme();
  return (s: Strength, on = false) => {
    const base = s === 'rule' ? { stroke: C.goldInk, strokeWidth: 3 } : s === 'common' ? { stroke: C.steel, strokeWidth: 2 } : { stroke: C.muted2, strokeWidth: 2, strokeDasharray: '6 5' };
    return on ? { ...base, strokeWidth: base.strokeWidth + 1.5 } : base;
  };
}

export default function SecondaryConditions() {
  const st = useStyles(makeStyles);
  const ui = useUi();
  const { scrollToView } = useShell();
  const mapRef = useRef<View>(null);
  const { c } = useLocalSearchParams<{ c?: string }>();
  // The URL holds the chosen condition, so condition pages can link straight to it. The pre-built page shows the
  // default, so hold it until hydration is done (viewport width known) to keep the first render matching the HTML.
  const vw = useViewportWidth();
  const hydrated = vw != null;
  const id = hydrated && c && MAP_NODES.some((n) => n.id === c) ? c : DEFAULT_NODE;
  const node = findNode(id)!;
  const causes = causesOf(id);
  const effects = effectsOf(id);
  const [pickedKey, setPickedKey] = useState<string | null>(null);
  const picked = [...effects, ...causes].find((l) => keyOf(l) === pickedKey) ?? effects[0] ?? causes[0];
  const [width, setWidth] = useState(0);
  const [q, setQ] = useState('');
  const [showAll, setShowAll] = useState(false);
  const { C } = useTheme();
  // Searching shows every match. Otherwise phones (and the pre-built page) start with the most common conditions.
  const brief = !q && !showAll && (vw == null || vw < COMPACT);
  const shown = q ? searchNodes(q) : brief ? MAP_NODES.filter((n) => POPULAR.includes(n.id) || n.id === id) : MAP_NODES;

  const choose = (next: string, scroll = false) => {
    setPickedKey(null);
    router.setParams({ c: next });
    if (scroll) scrollToView(mapRef);
  };

  return (
    <View>
      <PageHead
        title="VA Secondary Conditions Map: What Can You Claim Secondary To?"
        description="See which conditions are commonly claimed as secondary to others, like knee or back problems from flat feet, and which links are written into VA rules under 38 CFR § 3.310."
        crumbs={[['Secondary conditions', '/secondary-conditions']]}
        jsonLd={toolLd('VA Secondary Conditions Map', '/secondary-conditions', 'Interactive map of conditions commonly claimed as secondary to service-connected conditions.')}
      />
      <Hero
        eyebrow="Secondary conditions map"
        title="What can you claim secondary to?"
        lead="Pick a condition to see what it can lead to, and what can cause it. Tap any link to see why it’s claimed and how hard it is to prove."
      />
      <Wrap style={{ paddingVertical: 28, gap: 20 }}>
        <Panel>
          <PanelTitle>Pick a condition</PanelTitle>
          <TextInput
            value={q}
            onChangeText={setQ}
            onSubmitEditing={() => { const first = searchNodes(q)[0]; if (first) choose(first.id, true); }}
            placeholder="Search: foot, sciatica, blood pressure, TBI…"
            placeholderTextColor={C.muted2}
            style={st.search}
            aria-label="Search conditions"
            autoCorrect={false}
            returnKeyType="search"
          />
          {q ? <Text style={st.count} aria-live="polite">{shown.length ? `${shown.length} ${shown.length === 1 ? 'match' : 'matches'}` : 'No match in this map. Try another word, like “foot” or “nerve”.'}</Text> : null}
          <View style={st.picker}>
            {shown.map((n) => {
              const on = n.id === id;
              return (
                <Pressable key={n.id} onPress={() => choose(n.id, !!q || brief)} role="button" aria-pressed={on} style={({ pressed }) => [st.pick, on && st.pickOn, pressed && { opacity: 0.7 }]}>
                  <Text style={[st.pickText, on && st.pickTextOn]}>{n.name}</Text>
                </Pressable>
              );
            })}
            {brief ? (
              <Pressable onPress={() => setShowAll(true)} role="button" aria-expanded={false} style={({ pressed }) => [st.pick, st.more, pressed && { opacity: 0.7 }]}>
                <Text style={st.moreText}>Show all {MAP_NODES.length} ▾</Text>
              </Pressable>
            ) : null}
          </View>
        </Panel>

        <View ref={mapRef} collapsable={false}>
          <Panel>
            <PanelTitle sub={NODE_NOTES[id]}>{node.name}</PanelTitle>
            <Legend />
            <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ marginTop: 16 }}>
              {width >= WIDE_MIN
                ? <WideMap width={width} id={id} causes={causes} effects={effects} picked={picked} onPick={(l) => setPickedKey(keyOf(l))} />
                : <StackMap id={id} causes={causes} effects={effects} picked={picked} onPick={(l) => setPickedKey(keyOf(l))} />}
            </View>
          </Panel>
        </View>

        {picked ? <Detail link={picked} current={id} onExplore={(next) => choose(next)} /> : null}

        <Panel>
          <PanelTitle sub="Every link in this map. Tap a condition to open it above.">All links, A–Z</PanelTitle>
          <View style={{ gap: 12 }}>
            {MAP_NODES.filter((n) => effectsOf(n.id).length).map((n) => (
              <Text key={n.id} style={ui.body}>
                <Text style={st.azName} onPress={() => choose(n.id, true)} role="link">{n.name}</Text>
                {' can lead to: '}
                {effectsOf(n.id).map((l, i, all) => (
                  <Text key={l.to}>
                    <Text style={st.azLink} onPress={() => choose(l.to, true)} role="link">{nameOf(l.to)}</Text>
                    {l.strength !== 'common' ? ` (${STRENGTH[l.strength].tag.toLowerCase()})` : ''}
                    {i < all.length - 1 ? ', ' : ''}
                  </Text>
                ))}
              </Text>
            ))}
          </View>
        </Panel>

        <Text style={ui.body}>
          A link here isn’t a promise. Every secondary claim needs a current diagnosis and, unless it’s written into VA rules, a medical opinion connecting it to your rated condition. Read <TextLink href="/learn/secondary-service-connection">how secondary claims work</TextLink>, then see <TextLink href="/increase-rating">what a new rating would add</TextLink>.
        </Text>
        <Fine>Links are based on 38 CFR § 3.310 and commonly claimed medical connections, checked October 2026. This map isn’t complete and isn’t medical or legal advice. A free <TextLink href="https://www.va.gov/get-help-from-accredited-representative/">accredited VSO ↗</TextLink> can help with your claim.</Fine>
      </Wrap>
    </View>
  );
}

function Legend() {
  const st = useStyles(makeStyles);
  const line = useLineStyle();
  return (
    <View style={st.legend} role="list" aria-label="Line key">
      {(Object.keys(STRENGTH) as Strength[]).map((s) => (
        <View key={s} style={st.legendItem} role="listitem">
          <Svg width={28} height={10} aria-hidden><Path d="M1 5H27" {...line(s)} /></Svg>
          <Text style={st.legendText}>{STRENGTH[s].label}</Text>
        </View>
      ))}
    </View>
  );
}

type MapProps = { id: string; causes: SecondaryLink[]; effects: SecondaryLink[]; picked?: SecondaryLink; onPick: (l: SecondaryLink) => void };

// One linked condition. "dir" says which way the link runs, for screen readers.
function Chip({ link, dir, on, onPress, style }: { link: SecondaryLink; dir: 'cause' | 'effect'; on: boolean; onPress: () => void; style?: object }) {
  const st = useStyles(makeStyles);
  const line = useLineStyle();
  const other = dir === 'cause' ? link.from : link.to;
  const label = `${nameOf(link.from)} can lead to ${nameOf(link.to)}`;
  return (
    <Pressable onPress={onPress} role="button" aria-pressed={on} aria-label={`${label}. ${STRENGTH[link.strength].label}.`} style={({ pressed }) => [st.chip, on && st.chipOn, pressed && { opacity: 0.8 }, style]}>
      <Text style={st.chipName} numberOfLines={2}>{nameOf(other)}</Text>
      <View style={st.chipTagRow}>
        <Svg width={18} height={8} aria-hidden><Path d="M1 4H17" {...line(link.strength)} /></Svg>
        <Text style={st.chipTag}>{STRENGTH[link.strength].tag}</Text>
      </View>
    </Pressable>
  );
}

function Center({ id }: { id: string }) {
  const st = useStyles(makeStyles);
  return (
    <View style={st.center}>
      <Text style={st.centerEyebrow}>CONDITION</Text>
      <Text style={st.centerName} numberOfLines={2}>{nameOf(id)}</Text>
    </View>
  );
}

function Empty({ text }: { text: string }) {
  const st = useStyles(makeStyles);
  return <Text style={st.empty}>{text}</Text>;
}

// Wide screens: causes on the left, the condition in the middle, what it can lead to on the right.
function WideMap({ width, id, causes, effects, picked, onPick }: MapProps & { width: number }) {
  const st = useStyles(makeStyles);
  const line = useLineStyle();
  const colW = Math.min(280, Math.floor((width - 2 * 56) / 3));
  const step = CHIP_H + GAP;
  const colH = (n: number) => Math.max(n, 1) * step - GAP;
  const H = Math.max(colH(causes.length), colH(effects.length), CHIP_H + 24);
  const mid = H / 2;
  const leftX = 0;
  const centerX = (width - colW) / 2;
  const rightX = width - colW;
  const yAt = (n: number, i: number) => (H - colH(n)) / 2 + i * step + CHIP_H / 2;
  const curve = (x1: number, y1: number, x2: number, y2: number) => {
    const dx = (x2 - x1) / 2;
    return `M${x1} ${y1}C${x1 + dx} ${y1} ${x2 - dx} ${y2} ${x2} ${y2}`;
  };
  // Arrowhead pointing right, ending at (x, y).
  const arrow = (x: number, y: number) => `M${x - 8} ${y - 5}L${x} ${y}L${x - 8} ${y + 5}`;
  const isOn = (l: SecondaryLink) => picked != null && keyOf(l) === keyOf(picked);

  return (
    <View>
      <View style={[st.colHeads, { width }]}>
        <Text style={[st.colHead, { width: colW }]}>CAN BE CAUSED BY</Text>
        <Text style={[st.colHead, { width: colW, textAlign: 'right' }]}>CAN LEAD TO</Text>
      </View>
      <View style={{ width, height: H }}>
        <Svg width={width} height={H} style={StyleSheet.absoluteFill} aria-hidden>
          {causes.map((l, i) => {
            const y = yAt(causes.length, i);
            return [
              <Path key={`c${i}`} d={curve(leftX + colW, y, centerX - 2, mid)} fill="none" {...line(l.strength, isOn(l))} />,
              <Path key={`ca${i}`} d={arrow(centerX - 2, mid)} fill="none" {...line(l.strength)} strokeDasharray={undefined} />,
            ];
          })}
          {effects.map((l, i) => {
            const y = yAt(effects.length, i);
            return [
              <Path key={`e${i}`} d={curve(centerX + colW, mid, rightX - 2, y)} fill="none" {...line(l.strength, isOn(l))} />,
              <Path key={`ea${i}`} d={arrow(rightX - 2, y)} fill="none" {...line(l.strength)} strokeDasharray={undefined} />,
            ];
          })}
        </Svg>
        {causes.length
          ? causes.map((l, i) => <Chip key={keyOf(l)} link={l} dir="cause" on={isOn(l)} onPress={() => onPick(l)} style={{ position: 'absolute', left: leftX, top: yAt(causes.length, i) - CHIP_H / 2, width: colW }} />)
          : <View style={[st.emptyBox, { left: leftX, width: colW, top: mid - 30 }]}><Empty text={`Nothing in this map leads to ${nameOf(id).toLowerCase()} yet.`} /></View>}
        <View style={{ position: 'absolute', left: centerX, width: colW, top: mid - (CHIP_H + 16) / 2, height: CHIP_H + 16 }}>
          <Center id={id} />
        </View>
        {effects.length
          ? effects.map((l, i) => <Chip key={keyOf(l)} link={l} dir="effect" on={isOn(l)} onPress={() => onPick(l)} style={{ position: 'absolute', left: rightX, top: yAt(effects.length, i) - CHIP_H / 2, width: colW }} />)
          : <View style={[st.emptyBox, { left: rightX, width: colW, top: mid - 30 }]}><Empty text="No common secondaries in this map yet." /></View>}
      </View>
    </View>
  );
}

// Phones: the same map as a top-to-bottom list.
function StackMap({ id, causes, effects, picked, onPick }: MapProps) {
  const st = useStyles(makeStyles);
  const isOn = (l: SecondaryLink) => picked != null && keyOf(l) === keyOf(picked);
  return (
    <View style={{ gap: 10 }}>
      <Text style={st.colHead}>CAN BE CAUSED BY</Text>
      {causes.length
        ? causes.map((l) => <Chip key={keyOf(l)} link={l} dir="cause" on={isOn(l)} onPress={() => onPick(l)} />)
        : <Empty text={`Nothing in this map leads to ${nameOf(id).toLowerCase()} yet.`} />}
      <Text style={st.down} aria-hidden>↓</Text>
      <Center id={id} />
      <Text style={st.down} aria-hidden>↓</Text>
      <Text style={st.colHead}>CAN LEAD TO</Text>
      {effects.length
        ? effects.map((l) => <Chip key={keyOf(l)} link={l} dir="effect" on={isOn(l)} onPress={() => onPick(l)} />)
        : <Empty text="No common secondaries in this map yet." />}
    </View>
  );
}

// The picked link: why it's claimed, how strong it is, and where to go next.
function Detail({ link, current, onExplore }: { link: SecondaryLink; current: string; onExplore: (id: string) => void }) {
  const st = useStyles(makeStyles);
  const ui = useUi();
  const line = useLineStyle();
  const other = link.from === current ? link.to : link.from;
  const page = findNode(other)?.page;
  const s = STRENGTH[link.strength];
  return (
    <Panel>
      <Text style={st.detailH} role="heading" aria-level={2}>{nameOf(link.from)} → {nameOf(link.to)}</Text>
      <View style={st.badge}>
        <Svg width={22} height={8} aria-hidden><Path d="M1 4H21" {...line(link.strength)} /></Svg>
        <Text style={st.badgeText}>{s.label}</Text>
      </View>
      <Text style={[ui.body, { marginTop: 12 }]}>{link.how}</Text>
      <Text style={[ui.body, { marginTop: 8 }]}>{s.about}</Text>
      <View style={st.actions}>
        <Btn label={`Explore ${nameOf(other).toLowerCase()} →`} onPress={() => onExplore(other)} small />
        {page ? <TextLink href={`/conditions/${page}`} style={{ fontSize: 15 }}>How the VA rates {nameOf(other).toLowerCase()}</TextLink> : null}
      </View>
    </Panel>
  );
}

const makeStyles = (C: Palette) => StyleSheet.create({
  picker: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  search: { fontFamily: F.body, fontSize: 17, color: C.text, backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: 10, paddingVertical: 12, paddingHorizontal: 16 },
  count: { fontFamily: F.body, fontSize: 14, color: C.muted, marginTop: 10 },
  more: { borderStyle: 'dashed', borderColor: C.steel },
  moreText: { fontFamily: F.headSemi, fontSize: 14, color: C.steel },
  pick: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1, borderColor: C.border, backgroundColor: C.surface },
  pickOn: { backgroundColor: C.sel, borderColor: C.sel },
  pickText: { fontFamily: F.headSemi, fontSize: 14, color: C.text },
  pickTextOn: { color: C.white },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 18 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendText: { fontFamily: F.body, fontSize: 14, color: C.muted },
  colHeads: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  colHead: { fontFamily: F.monoSemi, fontSize: 12, letterSpacing: 1, color: C.muted2 },
  chip: { height: CHIP_H, justifyContent: 'center', gap: 4, paddingHorizontal: 14, borderRadius: 10, borderWidth: 1, borderColor: C.border, backgroundColor: C.surface },
  chipOn: { borderColor: C.steel, borderWidth: 2, backgroundColor: C.row },
  chipName: { fontFamily: F.headSemi, fontSize: 15, lineHeight: 19, color: C.ink },
  chipTagRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  chipTag: { fontFamily: F.mono, fontSize: 12, color: C.muted },
  center: { flex: 1, minHeight: CHIP_H + 16, justifyContent: 'center', paddingHorizontal: 16, borderRadius: R, backgroundColor: C.navy, borderWidth: 2, borderColor: C.gold },
  centerEyebrow: { fontFamily: F.monoSemi, fontSize: 11, letterSpacing: 1, color: C.gold },
  centerName: { fontFamily: F.headBold, fontSize: 18, lineHeight: 23, color: C.white, marginTop: 2 },
  empty: { fontFamily: F.body, fontSize: 14, lineHeight: 20, color: C.muted2, fontStyle: 'italic' },
  emptyBox: { position: 'absolute' },
  down: { fontSize: 20, color: C.muted2, textAlign: 'center' },
  detailH: { fontFamily: F.headBold, fontSize: 22, color: C.ink },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  badgeText: { fontFamily: F.bodySemi, fontSize: 14, color: C.muted },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 16, marginTop: 16 },
  azName: { fontFamily: F.bodyBold, color: C.ink },
  azLink: { color: C.steel, textDecorationLine: 'underline' },
});

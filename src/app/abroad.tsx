// Abroad tool: how far does your monthly payment go in popular countries?
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { ProfileStrip } from '@/components/ProfileStrip';
import { Btn, Fine, Hero, Night, Pad, PadGrid, PageHead, Panel, PanelTitle, Wrap } from '@/components/ui';
import type { Country } from '@/engine/engine';
import { money } from '@/lib/format';
import { F, R, type Palette } from '@/lib/theme';
import { useStyles, useTheme } from '@/lib/themeContext';
import { engine, toolLd, useInputs } from '@/lib/site';

const FACTS: [string, string][] = [
  ['Payments overseas', 'VA compensation can be deposited to a bank account in the U.S. or to many foreign banks. Check the VA’s current direct deposit options.'],
  ['Healthcare', 'The Foreign Medical Program can reimburse care for service-connected conditions abroad. Regular VA care is generally in the U.S.'],
  ['Taxes', 'VA disability compensation is tax-free in the U.S. Your new country may have its own rules, so check locally.'],
  ['Keep your VA file current', 'Update your address and bank details so exams and mail still reach you.'],
];

export default function Abroad() {
  const st = useStyles(makeStyles);
  const { ratings, family } = useInputs();
  const [key, setKey] = useState<string | null>(null);
  const data = useMemo(() => engine.abroad(ratings, family, key), [ratings, family, key]);

  return (
    <View>
      <PageHead
        title="VA Disability Abroad: Can You Live Overseas on Your Payment?"
        description="Living abroad on VA disability? See what your monthly payment covers in the Philippines, Thailand, Mexico and 47 more countries, plus healthcare and taxes overseas."
        crumbs={[['VA disability abroad', '/abroad']]}
        jsonLd={toolLd('VA Disability Abroad Calculator', '/abroad', 'Compare your monthly VA disability payment with typical living costs in 50 countries.')}
      />
      <Hero eyebrow="VA disability abroad" title="Can I live abroad on this?" lead="See what your monthly payment covers in popular countries for veterans." />
      <ProfileStrip summary={data?.summary ?? null} />
      <Wrap style={{ paddingVertical: 28, gap: 20 }}>
        {!data ? null : (
          <>
            <CountryPicker countries={engine.countries} selected={data.country.key} onSelect={setKey} />
            <Night>
              <Text style={st.verdict} aria-live="polite">{data.verdict}</Text>
              <CostScale pay={data.summary.hasRatings ? data.summary.monthly : null} country={data.country} />
              <Fine night>Budgets are ballpark monthly costs for one person: rent, food, utilities, transport and local health costs. They vary a lot by city and lifestyle.</Fine>
            </Night>
          </>
        )}
        <View style={st.facts}>
          {FACTS.map(([t, b]) => (
            <View key={t} style={st.fact}>
              <Text style={st.factT}>{t}</Text>
              <Text style={st.factB}>{b}</Text>
            </View>
          ))}
        </View>
        <Btn kind="outline" href="/learn/living-in-the-philippines-on-va-disability" label="Read: Living in the Philippines on VA disability →" style={{ alignSelf: 'flex-start' }} />
      </Wrap>
    </View>
  );
}

// Normalise for search: lower case, no accents ("Türkiye" matches "turkiye").
const norm = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

function matches(countries: Country[], query: string) {
  const q = norm(query);
  if (!q) return [];
  const names = (c: Country) => [c.name, ...(c.aliases ?? [])].map(norm);
  const starts = countries.filter((c) => names(c).some((n) => n.startsWith(q) || n.split(' ').some((w) => w.startsWith(q))));
  const contains = countries.filter((c) => !starts.includes(c) && names(c).some((n) => n.includes(q)));
  return [...starts, ...contains].slice(0, 8);
}

// The common countries as buttons, plus search and a full A–Z list for the rest.
function CountryPicker({ countries, selected, onSelect }: { countries: Country[]; selected: string; onSelect: (k: string) => void }) {
  const st = useStyles(makeStyles);
  const { C } = useTheme();
  const [query, setQuery] = useState('');
  const [all, setAll] = useState(false);
  const popular = countries.filter((c) => c.popular);
  const current = countries.find((c) => c.key === selected);
  const results = matches(countries, query);
  const az = [...countries].sort((a, b) => a.name.localeCompare(b.name));
  const pick = (k: string) => { onSelect(k); setQuery(''); setAll(false); };

  return (
    <Panel>
      <PanelTitle sub="The most popular choices for veterans. Search for any of 50 countries below.">Pick a country</PanelTitle>
      <PadGrid cols={3} gap={8}>
        {popular.map((c) => <Pad key={c.key} small label={c.name} on={c.key === selected} onPress={() => pick(c.key)} />)}
      </PadGrid>
      {current && !current.popular ? (
        <View style={st.pickRow}>
          <Text style={st.pickLabel}>Your pick</Text>
          <View style={{ flex: 1 }}><Pad small on label={current.name} onPress={() => {}} /></View>
        </View>
      ) : null}

      <View style={st.searchBox}>
        <Svg width={18} height={18} viewBox="0 0 24 24" aria-hidden>
          <Circle cx={10.5} cy={10.5} r={6.5} stroke={C.muted2} strokeWidth={2.2} fill="none" />
          <Path d="M15.5 15.5L21 21" stroke={C.muted2} strokeWidth={2.2} strokeLinecap="round" />
        </Svg>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search 50 countries: Spain, Panama, Bali…"
          placeholderTextColor={C.muted2}
          style={st.searchInput}
          autoCorrect={false}
          autoCapitalize="words"
          returnKeyType="search"
          onSubmitEditing={() => { if (results[0]) pick(results[0].key); }}
          aria-label="Search countries"
        />
        {query ? (
          <Pressable onPress={() => setQuery('')} role="button" aria-label="Clear search" style={st.clear}>
            <Text style={st.clearText}>×</Text>
          </Pressable>
        ) : null}
      </View>

      {query ? (
        <View style={st.results} role="list" aria-label="Matching countries">
          {results.length ? results.map((c) => (
            <Pressable key={c.key} onPress={() => pick(c.key)} role="button" aria-label={`Show ${c.name}`} style={(s) => [st.result, (s as { hovered?: boolean }).hovered && st.resultHover, c.key === selected && st.resultOn]}>
              <Text style={st.resultName}>{c.name}</Text>
              <Text style={st.resultMeta}>{money(c.modest)} – {money(c.comfortable)}/mo</Text>
            </Pressable>
          )) : <Text style={st.noMatch}>No country matches “{query}”. Try another spelling, or see all 50 below.</Text>}
        </View>
      ) : null}

      <Pressable onPress={() => setAll((v) => !v)} role="button" aria-expanded={all} style={st.allToggle}>
        <Text style={st.allText}>{all ? 'Hide the full list ▴' : `See all ${countries.length} countries ▾`}</Text>
      </Pressable>
      {all ? (
        <View style={st.allList}>
          {az.map((c) => (
            <Pressable key={c.key} onPress={() => pick(c.key)} role="button" aria-label={`Show ${c.name}`} style={[st.chip, c.key === selected && st.chipOn]}>
              <Text style={[st.chipText, c.key === selected && { color: C.white }]}>{c.name}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </Panel>
  );
}

const ZONES = [
  { key: 'short', label: 'Short of modest', color: '#C2505E' },
  { key: 'modest', label: 'Modest', color: '#C9A227' },
  { key: 'comfortable', label: 'Comfortable', color: '#3E9B66' },
] as const;

// Cost-of-living scale for one country, with a pin showing where the veteran's monthly pay lands.
function CostScale({ pay, country }: { pay: number | null; country: Country }) {
  const st = useStyles(makeStyles);
  const [w, setW] = useState(0);
  const { modest, comfortable, name } = country;
  // Leave room past "comfortable" so that zone is visible, and past the pay so the pin isn't on the edge.
  const max = Math.max(comfortable * 1.4, (pay ?? 0) * 1.12);
  const x = (v: number) => (Math.min(v, max) / max) * w;
  const zoneEdges = [0, modest, comfortable, max];
  const zone = pay == null ? null : pay >= comfortable ? 2 : pay >= modest ? 1 : 0;

  // Keep the pin's label on screen near either end.
  const BUBBLE = 168;
  const pinX = pay == null ? 0 : x(pay);
  const bubbleLeft = Math.max(0, Math.min(w - BUBBLE, pinX - BUBBLE / 2));

  return (
    <View
      style={{ marginTop: 20 }}
      aria-label={
        pay == null
          ? `Cost of living in ${name}: modest ${money(modest)}, comfortable ${money(comfortable)} a month.`
          : `Your ${money(pay)} a month lands in the ${ZONES[zone!].label.toLowerCase()} range for ${name}. Modest budget ${money(modest)}, comfortable ${money(comfortable)}.`
      }
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
    >
      {w > 0 ? (
        <>
          {/* pin label */}
          <View style={{ height: 62 }}>
            {pay != null ? (
              <>
                <View style={[st.bubble, { left: bubbleLeft, width: BUBBLE }]}>
                  <Text style={st.bubbleLabel}>YOU GET</Text>
                  <Text style={st.bubbleValue}>{money(pay)}<Text style={st.bubbleUnit}>/mo</Text></Text>
                </View>
                <View style={[st.pointer, { left: pinX - 7 }]} />
              </>
            ) : null}
          </View>

          {/* zones */}
          <View style={st.bar}>
            {ZONES.map((z, i) => {
              const zw = x(zoneEdges[i + 1]) - x(zoneEdges[i]);
              const on = zone === i;
              return (
                <View key={z.key} style={[st.zone, { width: zw, backgroundColor: z.color, opacity: zone == null || on ? 1 : 0.38 }]}>
                  {zw > 9 * z.label.length + 24 ? <Text style={st.zoneText} numberOfLines={1}>{z.label}</Text> : null}
                </View>
              );
            })}
            {pay != null ? <View style={[st.pin, { left: pinX - 2 }]} /> : null}
          </View>

          {/* boundary values under the bar */}
          <View style={{ height: 44 }}>
            {[{ v: modest, l: 'Modest' }, { v: comfortable, l: 'Comfortable' }].map((t) => (
              <View key={t.l} style={[st.tick, { left: Math.max(0, Math.min(w - 110, x(t.v) - 55)) }]}>
                <View style={[st.tickLine, { left: x(t.v) - Math.max(0, Math.min(w - 110, x(t.v) - 55)) - 1 }]} />
                <Text style={st.tickValue}>{money(t.v)}</Text>
                <Text style={st.tickLabel}>{t.l}</Text>
              </View>
            ))}
          </View>
        </>
      ) : null}

      {/* legend: works even where a zone is too narrow for its name */}
      <View style={st.legend}>
        {ZONES.map((z, i) => (
          <View key={z.key} style={st.legendItem}>
            <View style={[st.swatch, { backgroundColor: z.color }]} />
            <Text style={[st.legendText, zone === i && st.legendOn]}>
              {z.label}
              {i === 0 ? ` (under ${money(modest)})` : i === 1 ? ` (${money(modest)}–${money(comfortable)})` : ` (${money(comfortable)}+)`}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const makeStyles = (C: Palette) => StyleSheet.create({
  verdict: { fontFamily: F.head, fontSize: 24, lineHeight: 31, color: C.white },
  bubble: { position: 'absolute', top: 0, height: 52, borderRadius: 10, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  bubbleLabel: { fontFamily: F.monoSemi, fontSize: 10, letterSpacing: 1, color: '#4A5568' },
  bubbleValue: { fontFamily: F.monoSemi, fontSize: 20, color: '#1B2A41' },
  bubbleUnit: { fontFamily: F.body, fontSize: 12, color: '#4A5568' },
  pointer: { position: 'absolute', top: 50, width: 0, height: 0, borderLeftWidth: 7, borderRightWidth: 7, borderTopWidth: 9, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: C.white },
  bar: { height: 40, flexDirection: 'row', borderRadius: 10, overflow: 'hidden', backgroundColor: C.nightTrack },
  zone: { height: '100%', justifyContent: 'center', paddingHorizontal: 10, borderRightWidth: 2, borderRightColor: C.navy },
  zoneText: { fontFamily: F.bodyBold, fontSize: 13, color: '#FFFFFF' },
  pin: { position: 'absolute', top: 0, bottom: 0, width: 4, backgroundColor: C.white, borderRadius: 2 },
  tick: { position: 'absolute', top: 0, width: 110, alignItems: 'center', paddingTop: 10 },
  tickLine: { position: 'absolute', top: 0, width: 2, height: 8, backgroundColor: C.nightMuted },
  tickValue: { fontFamily: F.monoSemi, fontSize: 13, color: C.white },
  tickLabel: { fontFamily: F.body, fontSize: 12, color: C.nightMuted },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 14 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  swatch: { width: 12, height: 12, borderRadius: 3 },
  legendText: { fontFamily: F.body, fontSize: 13, color: C.nightMuted },
  legendOn: { fontFamily: F.bodyBold, color: C.white },
  pickRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 10 },
  pickLabel: { fontFamily: F.monoSemi, fontSize: 12, letterSpacing: 0.8, color: C.muted2 },
  searchBox: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 16, borderWidth: 1, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, backgroundColor: C.surface },
  searchInput: { flex: 1, paddingVertical: 12, fontFamily: F.body, fontSize: 16, color: C.text, outlineStyle: 'none' } as object,
  clear: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  clearText: { fontSize: 20, color: C.muted2 },
  results: { marginTop: 6, borderWidth: 1, borderColor: C.border, borderRadius: 10, overflow: 'hidden' },
  result: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, paddingVertical: 12, paddingHorizontal: 14, borderBottomWidth: 1, borderBottomColor: C.line, backgroundColor: C.surface },
  resultHover: { backgroundColor: C.row },
  resultOn: { backgroundColor: C.row },
  resultName: { fontFamily: F.bodySemi, fontSize: 16, color: C.ink },
  resultMeta: { fontFamily: F.mono, fontSize: 13, color: C.muted2 },
  noMatch: { fontFamily: F.body, fontSize: 15, color: C.muted, padding: 14 },
  allToggle: { alignSelf: 'flex-start', paddingVertical: 10, marginTop: 6 },
  allText: { fontFamily: F.bodySemi, fontSize: 15, color: C.steel },
  allList: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { paddingVertical: 7, paddingHorizontal: 12, borderRadius: 999, borderWidth: 1, borderColor: C.border, backgroundColor: C.surface },
  chipOn: { backgroundColor: C.sel, borderColor: C.sel },
  chipText: { fontFamily: F.bodySemi, fontSize: 14, color: C.text },
  facts: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  fact: { flexGrow: 1, flexBasis: 240, backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: R, padding: 18 },
  factT: { fontFamily: F.headBold, fontSize: 17, color: C.ink, marginBottom: 4 },
  factB: { fontFamily: F.body, fontSize: 15, lineHeight: 22, color: C.muted },
});

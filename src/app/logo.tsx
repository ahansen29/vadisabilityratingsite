// Test-site only: the logo concepts side by side, at full size, at real icon sizes, and in the header.
import { Text, View } from 'react-native';
import { CHEVRONS } from '@/components/LogoChevrons';
import { CONCEPTS, ConceptMark, type Concept } from '@/components/LogoConcepts';
import { FIFTY } from '@/components/LogoFifty';
import { MOUNTAIN } from '@/components/LogoMountain';
import { TRUST } from '@/components/LogoTrust';
import { Mark, MarkColor, MarkSolid } from '@/components/Mark';
import { BRAND } from '@/lib/theme';
import { Btn, Hero, MonoLabel, PageHead, Panel, PanelTitle, Wrap } from '@/components/ui';
import { SHOW_EXTRAS } from '@/lib/flags';
import { F } from '@/lib/theme';
import { useTheme } from '@/lib/themeContext';
import NotFound from './+not-found';

export default function Logo() {
  const { C } = useTheme();
  if (!SHOW_EXTRAS) return <NotFound />;
  const bigPanels = (list: Concept[], title: string, sub: string) => (
    <View style={{ backgroundColor: C.band, paddingVertical: 32 }}>
      <Wrap>
        <PanelTitle sub={sub}>{title}</PanelTitle>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20, marginTop: 16 }}>
          {list.map((c) => (
            <Panel key={c.key} style={{ flexGrow: 1, flexBasis: 280, maxWidth: 420 }}>
              <PanelTitle sub={c.idea}>{`${c.key} · ${c.name}`}</PanelTitle>
              <View style={{ alignItems: 'center', paddingVertical: 12 }}>
                <ConceptMark concept={c} size={180} bg={C.surface} />
              </View>
              <MonoLabel>Icon sizes: 64 · 32 · 16 px</MonoLabel>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 16, marginTop: 8, marginBottom: 18 }}>
                {[64, 32, 16].map((s) => <ConceptMark key={s} concept={c} size={s} bg={C.surface} />)}
              </View>
              <MonoLabel>In the header</MonoLabel>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8, marginBottom: 14 }}>
                <ConceptMark concept={c} size={34} bg={C.surface} />
                <Text style={{ fontFamily: F.bodySemi, fontSize: 18, letterSpacing: -0.2, color: C.ink, flexShrink: 1 }}>VA Disability Rating Tools</Text>
              </View>
              <Text style={{ fontFamily: F.body, fontSize: 15, lineHeight: 22, color: C.muted }}>{c.note}</Text>
            </Panel>
          ))}
        </View>
      </Wrap>
    </View>
  );
  const smallGrid = (list: Concept[], title: string, sub: string) => (
    <View style={{ paddingVertical: 32 }}>
      <Wrap>
        <PanelTitle sub={sub}>{title}</PanelTitle>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 16 }}>
          {list.map((c) => (
            <Panel key={c.key} style={{ flexGrow: 1, flexBasis: 170, maxWidth: 240 }}>
              <View style={{ alignItems: 'center', paddingVertical: 6 }}>
                <ConceptMark concept={c} size={96} bg={C.surface} />
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 12, marginVertical: 8 }}>
                {[32, 16].map((s) => <ConceptMark key={s} concept={c} size={s} bg={C.surface} />)}
              </View>
              <Text style={{ fontFamily: F.bodySemi, fontSize: 15, color: C.ink }}>{`${c.key}. ${c.name}`}</Text>
              <Text style={{ fontFamily: F.body, fontSize: 13, lineHeight: 18, color: C.muted, marginTop: 4 }}>{c.idea}</Text>
            </Panel>
          ))}
        </View>
      </Wrap>
    </View>
  );
  return (
    <View>
      <PageHead crumbs={[['Logo', '/logo']]} title="Logo concepts" description="Logo and brandmark concepts." noindex />
      <Hero eyebrow="Test site only" title="Logo concepts" lead="The Stars & Stripes Chevrons (C1), reversed: white on Service Navy, is the official logo. Its versions and rules are first, then every concept explored on the way there. Colours and type live in the Brand tab." />
      <View style={{ paddingVertical: 32 }}>
        <Wrap>
          <PanelTitle sub="Two rank chevrons cut from the flag: the blue star field on top, red and white stripes below. Earned rank, in flag form.">The mark</PanelTitle>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20, marginTop: 16 }}>
            {([
              ['Primary: navy badge', 'The logo. White chevrons on a rounded Service Navy badge, on any page colour, light or dark. Header, favicon, app icon.', BRAND.ivory, <Mark key="m" size={120} />],
              ['Reversed, open', 'White chevrons straight on a navy surface: the results panel, the footer of a navy page, photos.', BRAND.navy, <MarkSolid key="m" size={120} color="#FFFFFF" />],
              ['One colour', 'Navy chevrons on a light surface, no badge. Stamps, embroidery, print.', BRAND.ivory, <MarkSolid key="m" size={120} color={BRAND.navy} />],
              ['Flag colour (secondary)', 'Blue star field, red stripes. Only for special moments, like Veterans Day or merch. Never in the header.', BRAND.ivory, <MarkColor key="m" size={120} />],
            ] as const).map(([name, use, bg, mark]) => (
              <Panel key={name} style={{ flexGrow: 1, flexBasis: 220, maxWidth: 280 }}>
                <View style={{ backgroundColor: bg, borderRadius: 10, alignItems: 'center', paddingVertical: 20, marginBottom: 12, borderWidth: 1, borderColor: C.line }}>{mark}</View>
                <Text style={{ fontFamily: F.bodySemi, fontSize: 16, color: C.ink }}>{name}</Text>
                <Text style={{ fontFamily: F.body, fontSize: 14, lineHeight: 20, color: C.muted, marginTop: 4 }}>{use}</Text>
              </Panel>
            ))}
          </View>
          <Panel style={{ marginTop: 20 }}>
            <PanelTitle>Using the mark</PanelTitle>
            {[
              'Colours: white on Service Navy #14284B. The badge corner radius is 22% of its width.',
              'Use the navy badge everywhere by default. Drop the badge only when the surface is already navy.',
              'Points up, star chevron on top, stripes below. Never flip, rotate, stretch or swap the order.',
              'Smallest size: 16px (browser tab). Below 24px the stars drop out; the favicon uses that small cut.',
              'Inside the badge the chevrons fill 64% of the width. Don’t enlarge them to the edge.',
              'Clear space: at least the height of one chevron on every side.',
              'Don’t recolour the badge, add a third chevron, add shadows or outlines, or use the flag-colour version as the main logo.',
            ].map((t) => (
              <View key={t} style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
                <Mark size={18} />
                <Text style={{ fontFamily: F.body, fontSize: 15, lineHeight: 22, color: C.text, flexShrink: 1 }}>{t}</Text>
              </View>
            ))}
            <View style={{ flexDirection: 'row', marginTop: 16 }}><Btn label="Open the brand kit" kind="outline" href="/brand" small /></View>
          </Panel>
        </Wrap>
      </View>
      {bigPanels(CHEVRONS, 'Flag chevrons', 'Two rank chevrons cut from the flag. C1, the star field over the stripes, is the official mark (used reversed, on navy); C2 is stars only.')}
      {bigPanels(MOUNTAIN, 'Mountain, simplified', 'Your pick from the 50 (#25 Summit Flag), stripped back: no snowcap, steeper 60° slopes, a bigger flag that survives at 16px.')}
      {smallGrid(TRUST, '50 trustworthy ideas (newest)', 'A calmer round in the site palette: steel blue and navy, gold and green only as small accents. The T numbers make it easy to pick favorites.')}
      {bigPanels(CONCEPTS, 'Earlier rounds', 'Six brandmark ideas (1–6), then the two folded-flag V favorites (A and A2).')}
      {smallGrid(FIFTY, '50 quick ideas (round 3)', 'Quick sketches across ratings, service, support, guides and flag shapes.')}
    </View>
  );
}

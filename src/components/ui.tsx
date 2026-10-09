import { Link, usePathname, type Href } from 'expo-router';
import Head from 'expo-router/head';
import type { ReactNode } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View, type PressableProps, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { SITE_NAME, SITE_URL } from '@/lib/site';
import { F, MAX_W, PILL, R, R_KEY, R_SM, type Palette } from '@/lib/theme';
import { Icon } from './Icon';
import { useStyles, useTheme } from '@/lib/themeContext';


// Search and sharing tags for a page (web only; no-op on native): title, description, canonical URL,
// Open Graph / Twitter card, breadcrumbs, and optional structured data (JSON-LD).
// Long titles drop the " | site name" suffix so Google shows the keywords instead of cutting them off.
type Crumb = [name: string, path: string];
type HeadProps = { title: string; description?: string; home?: boolean; noindex?: boolean; type?: 'website' | 'article'; jsonLd?: object | object[]; crumbs?: Crumb[] };
export function PageHead({ title, description, home, noindex, type = 'website', jsonLd, crumbs }: HeadProps) {
  const path = usePathname();
  if (Platform.OS !== 'web') return null;
  const branded = `${title} | ${SITE_NAME}`;
  const fullTitle = home || branded.length > 65 ? title : branded;
  const url = SITE_URL + (path === '/' ? '/' : path);
  const image = `${SITE_URL}/og.png`;
  const trail: Crumb[] = home || noindex ? [] : [['Home', '/'], ...(crumbs ?? [[title.split(/[:(]/)[0].trim(), path]])];
  const ld = [
    ...(jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : []),
    ...(trail.length ? [{
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: trail.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE_URL + p })),
    }] : []),
  ];
  return (
    <Head>
      <title>{fullTitle}</title>
      {description ? <meta name="description" content={description} /> : null}
      {noindex
        ? <meta name="robots" content="noindex" />
        : <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />}
      {noindex ? null : <link rel="canonical" href={url} />}
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content="en_US" />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      {description ? <meta property="og:description" content={description} /> : null}
      <meta property="og:url" content={url} />
      <meta property="og:image" content={image} />
      <meta property="og:image:type" content="image/png" />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content="VA Disability Rating Tools: free VA disability calculator, built by a veteran" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      {description ? <meta name="twitter:description" content={description} /> : null}
      <meta name="twitter:image" content={image} />
      {ld.length ? <script type="application/ld+json">{JSON.stringify(ld.length === 1 ? ld[0] : ld)}</script> : null}
    </Head>
  );
}

export function Wrap({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const s = useUi();
  return <View style={[s.wrap, style]}>{children}</View>;
}

const hero = (part: string) => (Platform.OS === 'web' ? ({ dataSet: { hero: part } } as object) : {});

export function Hero({ eyebrow, title, lead, note, badges }: { eyebrow?: string; title: string; lead: string; note?: string; badges?: string[] }) {
  const { C } = useTheme();
  const s = useUi();
  // Phones get a tighter hero so the page's tool starts sooner (CSS in +html.tsx, so pre-rendered pages don't shift).
  return (
    <View style={s.hero} {...hero('band')}>
      <Wrap>
        {eyebrow ? <Text style={s.eyebrow}>{eyebrow}</Text> : null}
        <Text style={s.heroTitle} role="heading" aria-level={1} {...hero('title')}>{title}</Text>
        <Text style={s.heroLead} {...hero('lead')}>{lead}</Text>
        {badges?.length ? (
          <View style={s.badges} role="list">
            {badges.map((b) => (
              <View key={b} style={s.badge} role="listitem">
                <Icon name="check" size={15} color={C.brand} />
                <Text style={s.badgeText}>{b}</Text>
              </View>
            ))}
          </View>
        ) : null}
        {note ? <Text style={s.heroNote}>{note}</Text> : null}
      </Wrap>
    </View>
  );
}

export function Panel({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const s = useUi();
  return <View style={[s.panel, style]}>{children}</View>;
}

export function PanelTitle({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  const s = useUi();
  return (
    <View style={{ marginBottom: sub ? 14 : 12 }}>
      <Text style={s.panelH} role="heading" aria-level={2}>{children}</Text>
      {sub ? <Text style={[s.body, { marginTop: 4 }]}>{sub}</Text> : null}
    </View>
  );
}

export function StepHead({ step, title, desc }: { step: number; title: string; desc: string }) {
  const s = useUi();
  return (
    <View style={{ marginBottom: 14 }}>
      <View style={s.stepHead}>
        <Text style={s.stepTag} aria-label={`Step ${step}:`}>{step}</Text>
        <Text style={s.panelH} role="heading" aria-level={2}>{title}</Text>
      </View>
      <Text style={s.body}>{desc}</Text>
    </View>
  );
}

export function Night({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const s = useUi();
  return <View style={[s.night, style]}>{children}</View>;
}

export function Track({ pct, wide }: { pct: number; wide?: boolean }) {
  const s = useUi();
  return (
    <View style={[s.track, wide && { height: 12, marginTop: 16 }]} aria-hidden>
      <View style={[s.trackFill, { width: `${Math.max(0, Math.min(100, pct))}%` }]} />
    </View>
  );
}

type HoverState = { pressed: boolean; hovered?: boolean };

// Big tap-target button used for rating pads and target pickers.
export function Pad({ label, on, onPress, small, a11y }: { label: string; on?: boolean; onPress: () => void; small?: boolean; a11y?: string }) {
  const { C } = useTheme();
  const s = useUi();
  return (
    <Pressable
      onPress={onPress}
      role="button"
      aria-label={a11y ?? label}
      aria-selected={on}
      style={(st) => {
        const { pressed, hovered } = st as HoverState;
        return [s.pad, small && s.padSm, (hovered || pressed) && !on && s.padHover, on && s.padOn, pressed && { transform: [{ scale: 0.97 }] }];
      }}
    >
      <Text style={[s.padText, small && { fontSize: 17 }, on && { color: C.white }]}>{label}</Text>
    </Pressable>
  );
}

export function PadGrid({ children, cols, gap = 10 }: { children: ReactNode[]; cols: number; gap?: number }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -gap / 2, rowGap: gap }}>
      {children.map((c, i) => (
        <View key={i} style={{ width: `${100 / cols}%`, paddingHorizontal: gap / 2 }}>{c}</View>
      ))}
    </View>
  );
}

export function Seg<T extends string | number | boolean>({ options, value, onChange, label }: { options: [T, string][]; value: T; onChange: (v: T) => void; label: string }) {
  const { C } = useTheme();
  const s = useUi();
  return (
    <View style={s.seg} role="radiogroup" aria-label={label}>
      {options.map(([v, text]) => {
        const on = v === value;
        return (
          <Pressable key={String(v)} onPress={() => onChange(v)} role="radio" aria-checked={on} aria-label={`${label}: ${text}`} style={[s.segBtn, on && s.segOn]}>
            <Text style={[s.segText, on && { color: C.white }]}>{text}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Stepper({ value, onChange, label, max = 12 }: { value: number; onChange: (v: number) => void; label: string; max?: number }) {
  const { C } = useTheme();
  const s = useUi();
  return (
    <View style={s.stepper} role="group" aria-label={label}>
      <Pressable style={s.stepBtn} onPress={() => onChange(Math.max(0, value - 1))} role="button" aria-label={`Fewer: ${label}`} disabled={value <= 0}>
        <Icon name="minus" size={16} color={value <= 0 ? C.border : C.ink} />
      </Pressable>
      <Text style={s.stepVal} aria-live="polite">{value}</Text>
      <Pressable style={s.stepBtn} onPress={() => onChange(Math.min(max, value + 1))} role="button" aria-label={`More: ${label}`} disabled={value >= max}>
        <Icon name="plus" size={16} color={value >= max ? C.border : C.ink} />
      </Pressable>
    </View>
  );
}

type BtnKind = 'primary' | 'outline' | 'ghost' | 'link';
export function Btn({ label, onPress, kind = 'primary', href, style, small }: { label: string; onPress?: () => void; kind?: BtnKind; href?: string; style?: StyleProp<ViewStyle>; small?: boolean } & Pick<PressableProps, 'disabled'>) {
  const { C } = useTheme();
  const s = useUi();
  const box = [s.btn, small && s.btnSm, kind === 'primary' && s.btnPrimary, kind === 'outline' && s.btnOutline, kind === 'ghost' && s.btnGhost, kind === 'link' && s.btnLink, style];
  const text = [s.btnText, small && { fontSize: 15 }, kind === 'primary' && { color: C.onBrand }, kind === 'outline' && { color: C.ink }, kind === 'ghost' && { color: C.white }, kind === 'link' && [s.linkText, { fontSize: 17 }]];
  if (href) {
    return (
      <Link href={href as Href} asChild>
        <Pressable style={StyleSheet.flatten(box)} role="link"><Text style={text}>{label}</Text></Pressable>
      </Link>
    );
  }
  return (
    <Pressable style={(st) => [box, (st as HoverState).hovered && { opacity: 0.88 }]} onPress={onPress} role="button">
      <Text style={text}>{label}</Text>
    </Pressable>
  );
}

// A link that sits inside running text. Internal paths use the router; others open in a new tab / the browser.
export function TextLink({ href, children, style }: { href: string; children: ReactNode; style?: StyleProp<TextStyle> }) {
  const s = useUi();
  const external = /^https?:/.test(href);
  return (
    <Link href={href as Href} style={[s.linkText, style]} {...(external ? { target: '_blank', rel: 'noopener' } : {})}>
      {children}
    </Link>
  );
}

export function Loading() {
  const { C } = useTheme();
  return <View style={{ padding: 40, alignItems: 'center' }}><ActivityIndicator color={C.steel} /></View>;
}

export function ErrorBox({ retry, what = 'the rate tables' }: { retry?: () => void; what?: string }) {
  const s = useUi();
  return (
    <Panel>
      <Text style={s.body}>Sorry, {what} didn’t load. Check your connection and try again.</Text>
      {retry ? <Btn kind="outline" small label="Try again" onPress={retry} style={{ marginTop: 12, alignSelf: 'flex-start' }} /> : null}
    </Panel>
  );
}

export function Fine({ children, style, night }: { children: ReactNode; style?: StyleProp<TextStyle>; night?: boolean }) {
  const { C } = useTheme();
  const s = useUi();
  return <Text style={[s.fine, night && { color: C.nightMuted }, style]}>{children}</Text>;
}

export function MonoLabel({ children, night }: { children: ReactNode; night?: boolean }) {
  const { C } = useTheme();
  const s = useUi();
  return <Text style={[s.monoLabel, night && { color: C.nightMuted }]}>{children}</Text>;
}

export const useUi = () => useStyles(makeUi);

const makeUi = (C: Palette) => StyleSheet.create({
  wrap: { width: '100%', maxWidth: MAX_W, alignSelf: 'center', paddingHorizontal: 20 },
  // Hero: on the page itself, left-aligned, so the tool below starts above the fold. No band, no rule.
  hero: { paddingTop: 40, paddingBottom: 8 },
  eyebrow: { fontFamily: F.mono, fontSize: 15, lineHeight: 16, color: C.muted2, marginBottom: 10 },
  heroTitle: { fontFamily: F.head, fontSize: 44, lineHeight: 48, letterSpacing: -1.4, color: C.ink, marginBottom: 12, maxWidth: 860 },
  heroLead: { fontFamily: F.body, fontSize: 19, lineHeight: 29, color: C.muted, maxWidth: 640 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 18 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingVertical: 7, paddingHorizontal: 13, borderRadius: PILL, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  badgeText: { fontFamily: F.mono, fontSize: 15, color: C.ink },
  heroNote: { fontFamily: F.body, fontSize: 15, color: C.muted2, marginTop: 12 },
  panel: { backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, borderRadius: R_SM, padding: 24 },
  panelH: { fontFamily: F.head, fontSize: 21, lineHeight: 26, letterSpacing: -0.4, color: C.ink, flexShrink: 1 },
  body: { fontFamily: F.body, fontSize: 17, lineHeight: 26, color: C.muted },
  stepHead: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 },
  // Step number in a small ink disc: the calculator really is a two-step sequence.
  stepTag: { width: 26, height: 26, lineHeight: 26, borderRadius: 13, overflow: 'hidden', textAlign: 'center', backgroundColor: C.ink, color: C.scheme === 'dark' ? C.bg : C.white, fontFamily: F.head, fontSize: 13, fontVariant: ['tabular-nums'] },
  night: { backgroundColor: C.navy, borderRadius: R, padding: 24 },
  track: { height: 8, borderRadius: PILL, backgroundColor: C.nightTrack, overflow: 'hidden' },
  trackFill: { height: '100%', borderRadius: PILL, backgroundColor: C.gold },
  // Keypad: flat keys, the number set in the expanded face. Selected keys fill with ink.
  pad: { minHeight: 60, borderRadius: R_KEY, borderWidth: 1, borderColor: C.border, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center', paddingVertical: 8 },
  padSm: { minHeight: 46 },
  padHover: { backgroundColor: C.row, borderColor: C.ink },
  padOn: { backgroundColor: C.sel, borderColor: C.sel },
  padText: { fontFamily: F.headSemi, fontSize: 19, letterSpacing: -0.3, color: C.ink, fontVariant: ['tabular-nums'] },
  seg: { flexDirection: 'row', borderWidth: 1, borderColor: C.border, borderRadius: PILL, overflow: 'hidden', backgroundColor: C.surface, padding: 3, gap: 2 },
  segBtn: { minWidth: 54, minHeight: 38, paddingVertical: 8, paddingHorizontal: 14, borderRadius: PILL, alignItems: 'center', justifyContent: 'center' },
  segOn: { backgroundColor: C.sel },
  segText: { fontFamily: F.bodySemi, fontSize: 15, color: C.text },
  stepper: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: C.border, borderRadius: PILL, backgroundColor: C.surface },
  stepBtn: { width: 46, height: 44, alignItems: 'center', justifyContent: 'center' },
  stepSign: { fontFamily: F.bodySemi, fontSize: 22, color: C.ink },
  stepVal: { minWidth: 28, textAlign: 'center', fontFamily: F.headSemi, fontSize: 18, color: C.ink, fontVariant: ['tabular-nums'] },
  btn: { borderRadius: PILL, paddingVertical: 13, paddingHorizontal: 22, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  btnSm: { paddingVertical: 8, paddingHorizontal: 16, minHeight: 40 },
  btnPrimary: { backgroundColor: C.brand },
  btnOutline: { borderWidth: 1.5, borderColor: C.ink, backgroundColor: 'transparent' },
  btnGhost: { borderWidth: 1, borderColor: C.nightLine },
  btnLink: { paddingHorizontal: 2, paddingVertical: 6, minHeight: 0 },
  btnText: { fontFamily: F.bodySemi, fontSize: 16 },
  linkText: { color: C.steel, textDecorationLine: 'underline', fontFamily: F.bodySemi },
  fine: { fontFamily: F.body, fontSize: 14, lineHeight: 20, color: C.muted2, marginTop: 12 },
  monoLabel: { fontFamily: F.mono, fontSize: 14, color: C.muted2 },
});

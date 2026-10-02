import { Link, usePathname, type Href } from 'expo-router';
import Head from 'expo-router/head';
import type { ReactNode } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View, type PressableProps, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { SITE_NAME, SITE_URL } from '@/lib/site';
import { F, MAX_W, R, type Palette } from '@/lib/theme';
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

export function Hero({ eyebrow, title, lead, note, badges }: { eyebrow: string; title: string; lead: string; note?: string; badges?: string[] }) {
  const s = useUi();
  return (
    <View style={s.hero}>
      <Wrap>
        <Text style={s.eyebrow}>{eyebrow.toUpperCase()}</Text>
        <Text style={s.heroTitle} role="heading" aria-level={1}>{title}</Text>
        <Text style={s.heroLead}>{lead}</Text>
        {badges?.length ? (
          <View style={s.badges} role="list">
            {badges.map((b) => (
              <View key={b} style={s.badge} role="listitem">
                <Text style={s.badgeCheck} aria-hidden>✓</Text>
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
        <Text style={s.stepTag}>STEP {step}</Text>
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
        <Text style={[s.stepSign, value <= 0 && { color: C.border }]}>−</Text>
      </Pressable>
      <Text style={s.stepVal} aria-live="polite">{value}</Text>
      <Pressable style={s.stepBtn} onPress={() => onChange(Math.min(max, value + 1))} role="button" aria-label={`More: ${label}`} disabled={value >= max}>
        <Text style={[s.stepSign, value >= max && { color: C.border }]}>+</Text>
      </Pressable>
    </View>
  );
}

type BtnKind = 'primary' | 'outline' | 'ghost' | 'link';
export function Btn({ label, onPress, kind = 'primary', href, style, small }: { label: string; onPress?: () => void; kind?: BtnKind; href?: string; style?: StyleProp<ViewStyle>; small?: boolean } & Pick<PressableProps, 'disabled'>) {
  const { C } = useTheme();
  const s = useUi();
  const box = [s.btn, small && s.btnSm, kind === 'primary' && s.btnPrimary, kind === 'outline' && s.btnOutline, kind === 'ghost' && s.btnGhost, kind === 'link' && s.btnLink, style];
  const text = [s.btnText, small && { fontSize: 15 }, kind === 'primary' && { color: C.onGold }, kind === 'outline' && { color: C.steel }, kind === 'ghost' && { color: C.white }, kind === 'link' && s.linkText];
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
  hero: { backgroundColor: C.navy, paddingTop: 32, paddingBottom: 36 },
  eyebrow: { fontFamily: F.monoSemi, fontSize: 13, letterSpacing: 1, color: C.gold, marginBottom: 8 },
  heroTitle: { fontFamily: F.head, fontSize: 38, lineHeight: 42, color: C.white, marginBottom: 10, letterSpacing: -0.4 },
  heroLead: { fontFamily: F.body, fontSize: 19, lineHeight: 28, color: C.nightText2, maxWidth: 640 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 20 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, backgroundColor: C.nightCard, borderWidth: 1, borderColor: C.gold },
  badgeCheck: { fontFamily: F.bodySemi, fontSize: 16, lineHeight: 18, color: C.gold },
  badgeText: { fontFamily: F.bodySemi, fontSize: 16, color: C.white },
  heroNote: { fontFamily: F.body, fontSize: 14, color: C.nightMuted, marginTop: 14 },
  panel: { backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: R, padding: 22 },
  panelH: { fontFamily: F.headBold, fontSize: 22, lineHeight: 26, color: C.ink, flexShrink: 1 },
  body: { fontFamily: F.body, fontSize: 17, lineHeight: 26, color: C.muted },
  stepHead: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 6 },
  stepTag: { fontFamily: F.monoSemi, fontSize: 12, letterSpacing: 1, color: C.white, backgroundColor: C.sel, paddingVertical: 4, paddingHorizontal: 8, borderRadius: 6, overflow: 'hidden' },
  night: { backgroundColor: C.navy, borderRadius: R, padding: 24 },
  track: { height: 10, borderRadius: 99, backgroundColor: C.nightTrack, overflow: 'hidden' },
  trackFill: { height: '100%', backgroundColor: C.gold, borderRadius: 99 },
  pad: { minHeight: 56, borderRadius: 10, borderWidth: 1, borderColor: C.border, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center', paddingVertical: 10 },
  padSm: { minHeight: 46 },
  padHover: { backgroundColor: C.row, borderColor: C.steel },
  padOn: { backgroundColor: C.sel, borderColor: C.sel },
  padText: { fontFamily: F.headBold, fontSize: 20, color: C.ink },
  seg: { flexDirection: 'row', borderWidth: 1, borderColor: C.border, borderRadius: 10, overflow: 'hidden', backgroundColor: C.surface },
  segBtn: { minWidth: 56, paddingVertical: 10, paddingHorizontal: 14, alignItems: 'center' },
  segOn: { backgroundColor: C.sel },
  segText: { fontFamily: F.bodySemi, fontSize: 16, color: C.text },
  stepper: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: C.border, borderRadius: 10, backgroundColor: C.surface },
  stepBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  stepSign: { fontFamily: F.bodyBold, fontSize: 22, color: C.steel },
  stepVal: { minWidth: 32, textAlign: 'center', fontFamily: F.monoSemi, fontSize: 18, color: C.ink },
  btn: { borderRadius: 10, paddingVertical: 14, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center' },
  btnSm: { paddingVertical: 9, paddingHorizontal: 14 },
  btnPrimary: { backgroundColor: C.gold },
  btnOutline: { borderWidth: 1.5, borderColor: C.steel, backgroundColor: C.surface },
  btnGhost: { borderWidth: 1, borderColor: C.nightLine },
  btnLink: { paddingHorizontal: 2, paddingVertical: 6 },
  btnText: { fontFamily: F.headBold, fontSize: 17 },
  linkText: { color: C.steel, textDecorationLine: 'underline', fontFamily: F.bodySemi },
  fine: { fontFamily: F.body, fontSize: 14, lineHeight: 20, color: C.muted2, marginTop: 12 },
  monoLabel: { fontFamily: F.monoSemi, fontSize: 12, letterSpacing: 1, color: C.muted2 },
});

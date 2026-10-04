import { Link, router, usePathname, type Href } from 'expo-router';
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { AccessibilityInfo, Animated, BackHandler, Easing, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { useViewportWidth } from '@/lib/device';
import { F, type Palette } from '@/lib/theme';
import { useStyles, useTheme } from '@/lib/themeContext';
import { Flag } from './Flag';
import { Torch } from './Torch';
import { TextLink, Wrap } from './ui';

const NAV: [string, string][] = [
  ['/', 'Calculator'],
  ['/combined-ratings-table', 'Ratings table'],
  ['/increase-rating', 'Increase rating'],
  ['/conditions', 'Conditions'],
  ['/secondary-conditions', 'Secondary'],
  ['/back-pay', 'Back pay'],
  ['/abroad', 'Abroad'],
  ['/pay-rates', 'Pay chart'],
  ['/learn', 'Learn'],
  ['/about', 'About'],
];
const MORE: [string, string][] = [
  ['/privacy', 'Privacy'],
  ['/disclaimer', 'Disclaimer'],
  ['/contact', 'Contact'],
];

// Narrower than this, the tab row becomes a hamburger menu.
const COMPACT = 760;
const native = Platform.OS !== 'web';

// Marks a view as phone-only or desktop-only for the CSS in +html.tsx (renders data-only="..." on web).
const only = (which: 'compact' | 'wide') => (Platform.OS === 'web' ? ({ dataSet: { only: which } } as object) : {});

const isActive = (path: string, href: string) => (href === '/' ? path === '/' : path === href || path.startsWith(href + '/'));

// Lets a screen scroll the page to one of its views, and show a bar pinned to the bottom (calculator on phones).
type ShellCtx = {
  scrollToView: (ref: RefObject<View | null>) => void;
  setBottomBar: (node: ReactNode | null) => void;
};
const ShellContext = createContext<ShellCtx>({ scrollToView: () => {}, setBottomBar: () => {} });
export const useShell = () => useContext(ShellContext);

// Respect the device's "reduce motion" setting.
function useReduceMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => { if (alive) setReduce(v); }).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => { alive = false; sub.remove(); };
  }, []);
  return reduce;
}

export function Shell({ children, year, lastUpdatedLabel }: { children: ReactNode; year?: number; lastUpdatedLabel?: string }) {
  const { C } = useTheme();
  const st = useStyles(makeStyles);
  const scroll = useRef<ScrollView>(null);
  const content = useRef<View>(null);
  const [bar, setBar] = useState<ReactNode | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  // Picking a page hides the menu at once so it doesn't fade over the incoming page.
  const [snapShut, setSnapShut] = useState(false);
  const [headerH, setHeaderH] = useState(0);
  const insets = useSafeAreaInsets();
  const width = useViewportWidth();
  // null while the page is pre-rendered/hydrating: both headers are rendered and CSS shows the right one (see +html.tsx).
  const compact = width == null ? null : width < COMPACT;
  const path = usePathname();
  const reduceMotion = useReduceMotion();

  const scrollToView = useCallback((ref: RefObject<View | null>) => {
    if (!ref.current || !content.current) return;
    ref.current.measureLayout(content.current, (_x, y) => scroll.current?.scrollTo({ y: Math.max(0, y - headerH - 10), animated: true }));
  }, [headerH]);
  const ctx = useMemo(() => ({ scrollToView, setBottomBar: setBar }), [scrollToView]);

  // Page change: start at the top, and ease the new page in.
  const [enter] = useState(() => new Animated.Value(1));
  const firstPage = useRef(true);
  useLayoutEffect(() => {
    // The first page arrives pre-rendered: show it as is. Later pages start at the top and ease in.
    if (firstPage.current) { firstPage.current = false; return; }
    scroll.current?.scrollTo({ y: 0, animated: false });
    if (reduceMotion) return;
    enter.setValue(0);
    Animated.timing(enter, { toValue: 1, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: native }).start();
  }, [path, enter, reduceMotion]);
  const pageStyle = { opacity: enter, transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] };

  const go = useCallback((href: string) => {
    setSnapShut(true);
    setMenuOpen(false);
    router.navigate(href as Href);
  }, []);

  return (
    <ShellContext.Provider value={ctx}>
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        {/* One pinned block holds both headers (CSS hides the wrong one), so the sticky index never shifts. */}
        <ScrollView ref={scroll} stickyHeaderIndices={[0]} contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          <View onLayout={(e) => setHeaderH(e.nativeEvent.layout.height)}>
            {compact !== false ? (
              <View {...only('compact')}>
                <CompactHeader top={insets.top} open={menuOpen} onMenu={() => { setSnapShut(false); setMenuOpen((o) => !o); }} />
              </View>
            ) : null}
            {compact !== true ? <View {...only('wide')}><Header top={insets.top} /><ProudStrip /><NavTabs /></View> : null}
          </View>
          <View ref={content} collapsable={false} style={{ flexGrow: 1 }}>
            <Animated.View style={[{ flexGrow: 1 }, pageStyle]}>{children}</Animated.View>
          </View>
          <Footer year={year} lastUpdatedLabel={lastUpdatedLabel} bottom={insets.bottom + (bar ? 72 : 0)} />
        </ScrollView>
        {bar && !menuOpen ? <View style={[st.bar, { paddingBottom: 12 + insets.bottom }]}>{bar}</View> : null}
        {compact === true ? <Menu open={menuOpen} top={headerH} path={path} onClose={() => setMenuOpen(false)} onGo={go} reduceMotion={reduceMotion || snapShut} /> : null}
      </View>
    </ShellContext.Provider>
  );
}

function Logo({ small }: { small?: boolean }) {
  const st = useStyles(makeStyles);
  return (
    <Link href="/" asChild>
      <Pressable style={st.logo} role="link" aria-label="VA Disability Rating Tools home">
        <Flag width={small ? 32 : 44} />
        <Text style={[st.logoText, small && { fontSize: 16 }]} numberOfLines={1}>VA Disability Rating Tools</Text>
      </Pressable>
    </Link>
  );
}

function Header({ top }: { top: number }) {
  const st = useStyles(makeStyles);
  return (
    <View style={[st.header, { paddingTop: 14 + top }]}>
      <Wrap style={st.headerRow}>
        <Logo />
        <ThemeToggle />
      </Wrap>
    </View>
  );
}

// The promise, said once and proudly: a gold strip under the header on every page and every screen size.
function ProudStrip({ compact }: { compact?: boolean }) {
  const st = useStyles(makeStyles);
  return (
    <View style={st.proud} role="note" aria-label="Built by a veteran, for veterans. 100% free. No sign-up.">
      <Text style={[st.proudText, compact && { fontSize: 14 }]} numberOfLines={1} aria-hidden>
        <Text style={st.proudStar}>★ </Text>
        <Text style={st.proudBold}>{compact ? 'Built by a veteran' : 'Built by a veteran, for veterans'}</Text>
        <Text style={st.proudDot}>{'\u00A0\u00A0·\u00A0\u00A0'}</Text>
        100% free
        <Text style={st.proudDot}>{'\u00A0\u00A0·\u00A0\u00A0'}</Text>
        No sign-up
        {compact ? null : <Text style={st.proudStar}> ★</Text>}
      </Text>
    </View>
  );
}

// Phone header: stays pinned to the top, with the theme torch and the menu button.
function CompactHeader({ top, open, onMenu }: { top: number; open: boolean; onMenu: () => void }) {
  const st = useStyles(makeStyles);
  return (
    <View>
    <View style={[st.header, st.compact, { paddingTop: 10 + top }]}>
      <View style={{ flexShrink: 1 }}><Logo small /></View>
      <View style={st.compactRight}>
        <ThemeToggle />
        <Pressable onPress={onMenu} style={[st.iconBtn, open && st.iconBtnOn]} role="button" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'}>
          <Svg width={22} height={22} viewBox="0 0 24 24" aria-hidden>
            {open
              ? <Path d="M6 6l12 12M18 6L6 18" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" />
              : <Path d="M4 7h16M4 12h16M4 17h16" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" />}
          </Svg>
        </Pressable>
      </View>
    </View>
    <ProudStrip compact />
    </View>
  );
}

function Menu({ open, top, path, onClose, onGo, reduceMotion }: { open: boolean; top: number; path: string; onClose: () => void; onGo: (href: string) => void; reduceMotion: boolean }) {
  const st = useStyles(makeStyles);
  const { C } = useTheme();
  const [anim] = useState(() => new Animated.Value(0));
  const [shown, setShown] = useState(open);
  if (open && !shown) setShown(true);

  useEffect(() => {
    Animated.timing(anim, { toValue: open ? 1 : 0, duration: reduceMotion ? 0 : open ? 220 : 160, easing: Easing.out(Easing.cubic), useNativeDriver: native })
      .start(({ finished }) => { if (finished && !open) setShown(false); });
  }, [open, anim, reduceMotion]);

  // Escape (web) and the Android back button close the menu.
  useEffect(() => {
    if (!open) return;
    if (Platform.OS === 'web') {
      const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { onClose(); return true; });
    return () => sub.remove();
  }, [open, onClose]);

  if (!shown) return null;
  return (
    <View style={[StyleSheet.absoluteFill, { top }]} pointerEvents={open ? 'auto' : 'none'}>
      <Animated.View style={[StyleSheet.absoluteFill, st.backdrop, { opacity: anim }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} aria-label="Close menu" />
      </Animated.View>
      <Animated.View
        style={[st.menu, { opacity: anim, transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [-16, 0] }) }] }]}
        role="navigation"
        aria-label="Main"
      >
        {NAV.map(([href, label]) => {
          const on = isActive(path, href);
          return (
            <Pressable key={href} onPress={() => onGo(href)} role="link" aria-current={on ? 'page' : undefined} style={({ pressed }) => [st.item, on && st.itemOn, pressed && st.itemPressed]}>
              <View style={[st.itemBar, on && { backgroundColor: C.gold }]} />
              <Text style={[st.itemText, on && st.itemTextOn]}>{label}</Text>
              <Text style={[st.itemArrow, on && { color: C.gold }]}>›</Text>
            </Pressable>
          );
        })}
        <View style={st.moreRow}>
          {MORE.map(([href, label]) => (
            <Pressable key={href} onPress={() => onGo(href)} role="link" style={({ pressed }) => [st.more, pressed && { opacity: 0.6 }]}>
              <Text style={st.moreText}>{label}</Text>
            </Pressable>
          ))}
        </View>
      </Animated.View>
    </View>
  );
}

function ThemeToggle() {
  const { scheme, toggle } = useTheme();
  const st = useStyles(makeStyles);
  const dark = scheme === 'dark';
  return (
    <Pressable
      onPress={toggle}
      style={st.iconBtn}
      role="switch"
      aria-checked={!dark}
      aria-label={dark ? 'Torch out: dark mode. Light the torch for light mode' : 'Torch lit: light mode. Put out the torch for dark mode'}
      {...{ title: dark ? 'Light the torch (light mode)' : 'Put out the torch (dark mode)' }}
    >
      <Torch height={30} lit={!dark} />
    </Pressable>
  );
}

function NavTabs() {
  const { C } = useTheme();
  const st = useStyles(makeStyles);
  const path = usePathname();
  return (
    <View style={st.navWrap} role="navigation" aria-label="Main">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.tabs}>
        {NAV.map(([href, label]) => {
          const on = isActive(path, href);
          return (
            <Link key={href} href={href as Href} asChild>
              <Pressable style={on ? st.tabActive : st.tab} role="link" aria-current={on ? 'page' : undefined}>
                <Text style={[st.tabText, on && { color: C.white }]}>{label}</Text>
              </Pressable>
            </Link>
          );
        })}
      </ScrollView>
    </View>
  );
}

function Footer({ year, lastUpdatedLabel, bottom }: { year?: number; lastUpdatedLabel?: string; bottom: number }) {
  const st = useStyles(makeStyles);
  return (
    <View style={[st.footer, { paddingBottom: 32 + bottom }]}>
      <Wrap>
        <View style={st.footNav} role="navigation" aria-label="Footer">
          {[['/combined-ratings-table', 'Combined ratings table'], ['/conditions', 'VA ratings by condition'], ['/about', 'About'], ['/privacy', 'Privacy'], ['/disclaimer', 'Disclaimer'], ['/contact', 'Contact'], ['/learn', 'Guides']].map(([href, label]) => (
            <TextLink key={href} href={href} style={st.footLink}>{label}</TextLink>
          ))}
        </View>
        <Text style={st.footText}>Free estimate. Not affiliated with the U.S. Department of Veterans Affairs. Your official VA decision is what counts.</Text>
        <Text style={st.footText}>
          Sources: <TextLink href="https://www.va.gov/disability/compensation-rates/veteran-rates/" style={st.footLink}>VA.gov compensation rates</TextLink>
          {' · '}<TextLink href="https://www.ecfr.gov/current/title-38/section-4.25" style={st.footLink}>38 CFR § 4.25</TextLink>
          {' · '}<TextLink href="https://www.ecfr.gov/current/title-38/section-4.26" style={st.footLink}>§ 4.26</TextLink>
        </Text>
        <Text style={st.footText}>© {year ?? new Date().getFullYear()} VA Disability Rating Tools{lastUpdatedLabel ? ` · Rates last updated ${lastUpdatedLabel}` : ''}</Text>
      </Wrap>
    </View>
  );
}

const makeStyles = (C: Palette) => StyleSheet.create({
  header: { backgroundColor: C.navy, paddingBottom: 14 },
  headerRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  compact: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingHorizontal: 16, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: C.nightLine },
  compactRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logo: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoText: { fontFamily: F.head, fontSize: 20, color: C.white, flexShrink: 1 },
  iconBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.nightLine },
  iconBtnOn: { backgroundColor: C.nightCard },
  proud: { backgroundColor: C.gold, paddingVertical: 9, paddingHorizontal: 12, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: '#A8861A' },
  proudText: { fontFamily: F.bodySemi, fontSize: 16, color: C.onGold, letterSpacing: 0.2, textAlign: 'center' },
  proudBold: { fontFamily: F.headBold, color: C.onGold },
  proudStar: { color: C.onGold, fontSize: 17 },
  proudDot: { color: C.onGold, opacity: 0.6 },
  navWrap: { backgroundColor: C.surface, borderBottomWidth: 1, borderBottomColor: C.border },
  tabs: { gap: 8, paddingVertical: 10, paddingHorizontal: 20, flexGrow: 1, justifyContent: 'center' },
  tab: { paddingVertical: 9, paddingHorizontal: 16, borderRadius: 999, borderWidth: 1, borderColor: C.border, backgroundColor: C.surface },
  tabActive: { paddingVertical: 9, paddingHorizontal: 16, borderRadius: 999, borderWidth: 1, backgroundColor: C.sel, borderColor: C.sel },
  tabText: { fontFamily: F.headSemi, fontSize: 15, color: C.text },
  backdrop: { backgroundColor: 'rgba(8, 13, 22, 0.55)' },
  menu: { backgroundColor: C.navy, paddingTop: 6, paddingBottom: 18, paddingHorizontal: 12, borderBottomLeftRadius: 16, borderBottomRightRadius: 16, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 8 },
  item: { flexDirection: 'row', alignItems: 'center', minHeight: 50, borderRadius: 10, paddingRight: 12 },
  itemOn: { backgroundColor: C.nightCard },
  itemPressed: { backgroundColor: C.nightCard },
  itemBar: { width: 4, alignSelf: 'stretch', marginVertical: 10, borderRadius: 2, marginRight: 14, backgroundColor: 'transparent' },
  itemText: { flex: 1, fontFamily: F.headSemi, fontSize: 18, color: C.nightText2 },
  itemTextOn: { fontFamily: F.headBold, color: C.white },
  itemArrow: { fontSize: 24, color: C.nightMuted },
  moreRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: C.nightLine },
  more: { paddingVertical: 10, paddingHorizontal: 12 },
  moreText: { fontFamily: F.bodySemi, fontSize: 15, color: C.sky },
  footer: { backgroundColor: C.navy, paddingTop: 32, marginTop: 24 },
  footNav: { flexDirection: 'row', flexWrap: 'wrap', gap: 18, marginBottom: 14 },
  footLink: { color: C.sky, fontFamily: F.bodySemi },
  footText: { fontFamily: F.body, fontSize: 14, lineHeight: 21, color: C.nightText, marginBottom: 8 },
  bar: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: C.navy, paddingTop: 12, paddingHorizontal: 20, borderTopWidth: 1, borderTopColor: C.nightLine },
});

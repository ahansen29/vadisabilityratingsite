import { Link, router, usePathname, type Href } from 'expo-router';
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { AccessibilityInfo, Animated, BackHandler, Easing, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useViewportWidth } from '@/lib/device';
import upcoming from '@/data/upcoming-rates.json';
import { SHOW_EXTRAS } from '@/lib/flags';
import { meta } from '@/lib/site';
import { F, PILL, R, type Palette } from '@/lib/theme';
import { useStyles, useTheme } from '@/lib/themeContext';
import { Icon } from './Icon';
import { Mark } from './Mark';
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
  // Next year's rates, until rates.json rolls over and the pay chart shows them.
  ...(upcoming.year > meta.year ? [[`/${upcoming.year}-va-disability-rates`, `${upcoming.year} rates`] as [string, string]] : []),
  ['/learn', 'Learn'],
  ...(SHOW_EXTRAS ? [['/extras', 'Extras'], ['/logo', 'Logo'], ['/brand', 'Brand']] as [string, string][] : []),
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
  headerH: number; // height of the pinned site header, so a screen can pin its own things just below it
};
const ShellContext = createContext<ShellCtx>({ scrollToView: () => {}, setBottomBar: () => {}, headerH: 0 });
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
  const ctx = useMemo(() => ({ scrollToView, setBottomBar: setBar, headerH }), [scrollToView, headerH]);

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
            {compact !== true ? <View {...only('wide')}><Header top={insets.top} /><NavTabs /></View> : null}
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
  const { C } = useTheme();
  return (
    <Link href="/" asChild>
      <Pressable style={st.logo} role="link" aria-label="VA Disability Rating Tools home">
        <Mark size={small ? 30 : 34} />
        <Text style={[st.logoText, small && { fontSize: 16 }]} numberOfLines={1}>VA Disability Rating Tools</Text>
      </Pressable>
    </Link>
  );
}

function Header({ top }: { top: number }) {
  const st = useStyles(makeStyles);
  return (
    <View style={[st.header, { paddingTop: 10 + top }]}>
      <Wrap style={st.headerRow}>
        <Logo />
        <View style={st.headerRight}>
          <Pledge />
          <ThemeToggle />
        </View>
      </Wrap>
    </View>
  );
}

// The promise, said once on every page: in the header row on desktop, under the logo on phones.
function Pledge({ compact }: { compact?: boolean }) {
  const st = useStyles(makeStyles);
  return (
    <Text style={[st.promise, compact && st.promiseCompact]} role="note" numberOfLines={1}>
      <Text style={st.promiseBold}>{compact ? 'Built by a veteran.' : 'Built by a veteran, for veterans.'}</Text>
      {' Free, no sign-up.'}
    </Text>
  );
}

// Phone header: stays pinned to the top, with the theme switch and the menu button.
function CompactHeader({ top, open, onMenu }: { top: number; open: boolean; onMenu: () => void }) {
  const st = useStyles(makeStyles);
  const { C } = useTheme();
  return (
    <View style={[st.header, st.compactWrap, { paddingTop: 10 + top }]}>
      <View style={st.compact}>
        <View style={{ flexShrink: 1 }}><Logo small /></View>
        <View style={st.compactRight}>
          <ThemeToggle />
          <Pressable onPress={onMenu} style={[st.iconBtn, open && st.iconBtnOn]} role="button" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'}>
            <Icon name={open ? 'x' : 'list'} size={20} color={C.ink} />
          </Pressable>
        </View>
      </View>
      <Pledge compact />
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
              <Text style={[st.itemText, on && st.itemTextOn]}>{label}</Text>
              <Icon name="caretRight" size={18} color={on ? C.ink : C.muted2} />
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
  const { C, scheme, toggle } = useTheme();
  const st = useStyles(makeStyles);
  const dark = scheme === 'dark';
  return (
    <Pressable
      onPress={toggle}
      style={(s) => [st.iconBtn, (s as { hovered?: boolean }).hovered && st.iconBtnOn]}
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      {...{ title: dark ? 'Switch to light mode' : 'Switch to dark mode' }}
    >
      <Icon name={dark ? 'sun' : 'moon'} size={19} color={C.ink} />
    </Pressable>
  );
}

function NavTabs() {
  const st = useStyles(makeStyles);
  const path = usePathname();
  return (
    <View style={st.navWrap} role="navigation" aria-label="Main">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.tabs}>
        {NAV.map(([href, label]) => {
          const on = isActive(path, href);
          return (
            <Link key={href} href={href as Href} asChild>
              <Pressable style={StyleSheet.flatten([st.tab, on && st.tabOn])} role="link" aria-current={on ? 'page' : undefined}>
                <Text style={[st.tabText, on && st.tabTextOn]}>{label}</Text>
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
  const { C } = useTheme();
  return (
    <View style={[st.footer, { paddingBottom: 36 + bottom }]}>
      <Wrap>
        <View style={st.footBrand}>
          <Mark size={28} />
          <Text style={st.footName}>VA Disability Rating Tools</Text>
        </View>
        <View style={st.footNav} role="navigation" aria-label="Footer">
          {[['/pay-rates', 'VA disability pay chart'], ['/combined-ratings-table', 'Combined ratings table'], ['/conditions', 'VA ratings by condition'], ['/about', 'About'], ['/privacy', 'Privacy'], ['/disclaimer', 'Disclaimer'], ['/contact', 'Contact'], ['/learn', 'Guides']].map(([href, label]) => (
            <TextLink key={href} href={href} style={st.footLink}>{label}</TextLink>
          ))}
        </View>
        <Text style={st.footText}>Free estimate. Not affiliated with the U.S. Department of Veterans Affairs. Your official VA decision is what counts.</Text>
        <Text style={st.footText}>
          Sources: <TextLink href="https://www.va.gov/disability/compensation-rates/veteran-rates/" style={st.footLink}>VA.gov compensation rates</TextLink>
          {', '}<TextLink href="https://www.ecfr.gov/current/title-38/section-4.25" style={st.footLink}>38 CFR § 4.25</TextLink>
          {' and '}<TextLink href="https://www.ecfr.gov/current/title-38/section-4.26" style={st.footLink}>§ 4.26</TextLink>
        </Text>
        <Text style={st.footText}>© {year ?? new Date().getFullYear()} VA Disability Rating Tools.{lastUpdatedLabel ? ` Rates last updated ${lastUpdatedLabel}.` : ''}</Text>
      </Wrap>
    </View>
  );
}

const makeStyles = (C: Palette) => StyleSheet.create({
  // Light header: one hairline at the bottom, nothing stacked on it.
  header: { backgroundColor: C.surface, paddingBottom: 8 },
  headerRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 16, flexShrink: 1 },
  compactWrap: { paddingHorizontal: 16, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: C.line },
  compact: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  compactRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logo: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoText: { fontFamily: F.bodySemi, fontSize: 18, letterSpacing: -0.2, color: C.ink, flexShrink: 1 },
  iconBtn: { width: 44, height: 44, borderRadius: PILL, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.border },
  iconBtnOn: { backgroundColor: C.row },
  promise: { fontFamily: F.body, fontSize: 15, lineHeight: 18, color: C.muted2, flexShrink: 1 },
  // Fixed line heights: Archivo and the fallback font differ at 'normal', which shifted the page when the font swapped in.
  promiseCompact: { fontSize: 13, lineHeight: 14, marginTop: 6 },
  promiseBold: { fontFamily: F.bodySemi, color: C.ink },
  navWrap: { backgroundColor: C.surface, borderBottomWidth: 1, borderBottomColor: C.line, paddingBottom: 10 },
  tabs: { gap: 2, paddingHorizontal: 12, flexGrow: 1, justifyContent: 'center' },
  // The current page is a filled pill, not an underline: nothing collides with the header's hairline.
  tab: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: PILL },
  tabOn: { backgroundColor: C.ink },
  tabText: { fontFamily: F.mono, fontSize: 15, color: C.muted },
  tabTextOn: { color: C.scheme === 'dark' ? C.bg : C.white },
  backdrop: { backgroundColor: 'rgba(8, 14, 24, 0.45)' },
  menu: { backgroundColor: C.surface, paddingTop: 8, paddingBottom: 16, paddingHorizontal: 12, borderBottomLeftRadius: R, borderBottomRightRadius: R },
  item: { flexDirection: 'row', alignItems: 'center', minHeight: 52, borderRadius: R - 6, paddingHorizontal: 14 },
  itemOn: { backgroundColor: C.row },
  itemPressed: { backgroundColor: C.row },
  itemText: { flex: 1, fontFamily: F.head, fontSize: 19, letterSpacing: -0.3, color: C.muted },
  itemTextOn: { color: C.ink },
  moreRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: C.line },
  more: { paddingVertical: 10, paddingHorizontal: 14 },
  moreText: { fontFamily: F.bodySemi, fontSize: 15, color: C.muted },
  footer: { backgroundColor: C.band, paddingTop: 40, marginTop: 32, borderTopWidth: 1, borderTopColor: C.line },
  footBrand: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20 },
  footName: { fontFamily: F.bodySemi, fontSize: 16, color: C.ink },
  footNav: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 20, rowGap: 10, marginBottom: 18 },
  footLink: { color: C.ink, fontFamily: F.bodySemi },
  footText: { fontFamily: F.body, fontSize: 14, lineHeight: 21, color: C.muted2, marginBottom: 8, maxWidth: 720 },
  // Phone summary bar: a slice of the result instrument, pinned to the bottom.
  bar: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: C.navy, paddingTop: 12, paddingHorizontal: 16, borderTopLeftRadius: R, borderTopRightRadius: R },
});

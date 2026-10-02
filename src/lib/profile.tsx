// The ratings and family a visitor entered, shared by every tool (ported from the original state.js).
// Web: kept in sessionStorage (this tab only). Native: kept in memory while the app is open.
// Share links carry the same data after the # in the address.
import { createContext, useCallback, useContext, useMemo, useSyncExternalStore, type ReactNode } from 'react';
import { Platform } from 'react-native';

export const TENS = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
export const LIMBS: Record<string, string> = { la: 'Left arm', ra: 'Right arm', ll: 'Left leg', rl: 'Right leg' };
export const MAX_RATINGS = 20;

export type Limb = '' | 'la' | 'ra' | 'll' | 'rl';
export type RatingEntry = { id: number; v: number; limb: Limb };
export type Family = { married: boolean; aa: boolean; kids: number; school: number; parents: number };
export type Profile = { ratings: RatingEntry[]; nid: number } & Family;

const KEY = 'vdr-state-v1';
const isWeb = Platform.OS === 'web' && typeof window !== 'undefined';

export const emptyProfile = (): Profile => ({ ratings: [], nid: 1, married: false, aa: false, kids: 0, school: 0, parents: 0 });

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Number.isFinite(n) ? Math.trunc(n) : lo));

// Clean anything that claims to be a profile (from a link or storage) so bad data can never break the app.
export function sanitize(raw: any): Profile {
  const s = emptyProfile();
  if (!raw || typeof raw !== 'object') return s;
  const list = Array.isArray(raw.ratings) ? raw.ratings.slice(0, MAX_RATINGS) : [];
  let id = 1;
  for (const r of list) {
    const v = Number(r && r.v);
    if (!TENS.includes(v)) continue;
    const limb = r && Object.prototype.hasOwnProperty.call(LIMBS, r.limb) ? r.limb : '';
    s.ratings.push({ id: id++, v, limb });
  }
  s.nid = id;
  s.married = !!raw.married;
  s.aa = s.married && !!raw.aa;
  s.kids = clamp(Number(raw.kids), 0, 12);
  s.school = clamp(Number(raw.school), 0, 12);
  s.parents = clamp(Number(raw.parents), 0, 2);
  return s;
}

// Share-link format:  #r=50,30-ll,20-rl&d=1,0,1,0,0   (ratings, then married,A&A,kids,school,parents)
export function toHash(s: Profile) {
  const r = s.ratings.map((x) => x.v + (x.limb ? '-' + x.limb : '')).join(',');
  const d = [+s.married, +s.aa, s.kids, s.school, s.parents].join(',');
  return `#r=${r}&d=${d}`;
}

export function fromHash(hash: string): Profile | null {
  try {
    const h = new URLSearchParams(String(hash || '').replace(/^#/, ''));
    const r = h.get('r');
    if (!r) return null;
    const ratings = r.split(',').map((x) => { const [v, l] = x.split('-'); return { v: +v, limb: l || '' }; });
    const d = (h.get('d') || '0,0,0,0,0').split(',').map(Number);
    return sanitize({ ratings, married: !!d[0], aa: !!d[1], kids: d[2] || 0, school: d[3] || 0, parents: d[4] || 0 });
  } catch {
    return null;
  }
}

// The store lives outside React so the pre-built HTML (always empty) and the first client render match;
// numbers from a share link or this tab's storage apply right after.
const EMPTY = emptyProfile();
let current: Profile | undefined; // undefined = not loaded yet
const listeners = new Set<() => void>();

function load(): Profile {
  if (current) return current;
  current = EMPTY;
  if (isWeb) {
    const fromLink = fromHash(window.location.hash);
    if (fromLink) current = fromLink;
    else {
      try {
        const raw = window.sessionStorage.getItem(KEY);
        if (raw) current = sanitize(JSON.parse(raw));
      } catch { /* storage blocked */ }
    }
  }
  return current;
}

function save(next: Profile) {
  current = next;
  if (isWeb) try { window.sessionStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage blocked */ }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => { listeners.add(l); return () => listeners.delete(l); };

export const familyOf = (s: Profile): Family => ({ married: s.married, aa: s.aa, kids: s.kids, school: s.school, parents: s.parents });

type Ctx = { profile: Profile; family: Family; update: (fn: (s: Profile) => Profile) => void };
const ProfileContext = createContext<Ctx | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const profile = useSyncExternalStore(subscribe, load, () => EMPTY);
  const update = useCallback((fn: (s: Profile) => Profile) => save(fn(load())), []);
  const family = useMemo(() => familyOf(profile), [profile]);
  const value = useMemo(() => ({ profile, family, update }), [profile, family, update]);
  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error('useProfile outside ProfileProvider');
  return ctx;
}

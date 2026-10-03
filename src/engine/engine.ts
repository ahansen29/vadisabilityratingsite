// VA rating math (38 CFR 4.25, 4.26 incl. 4.26(d)), pay, back pay, and the result for each tool.
// Runs entirely on the visitor's device. Ported line for line from the original .NET engine
// (backend/src/VaDisability.Api/Engine + Services), which stays in the repo with its own tests.
// No imports: data (rates.json, abroad.json) is passed in, so Node can test this file directly.

// ---------------- types ----------------
export type Limb = '' | 'la' | 'ra' | 'll' | 'rl';
export type Rating = { id: number; v: number; limb: Limb };
export type Family = { married: boolean; aa: boolean; kids: number; school: number; parents: number };

type RateRow = { base: number; spouse?: number; child?: number; childWithSpouse?: number; parent?: number; additionalChild?: number; schoolChild?: number; spouseAA?: number };
export type RatesData = {
  year: number;
  effectiveDate: string;
  effectiveLabel: string;
  colaLabel: string;
  lastUpdated: string;
  lastUpdatedLabel: string;
  source: string;
  rates: Record<string, RateRow>;
  history?: Record<string, Record<string, number> | string>;
};
export type Country = { key: string; name: string; modest: number; comfortable: number; popular?: boolean; aliases?: string[] | null };

export type PayLine = { label: string; amount: number; isAddOn: boolean };
export type Summary = { hasRatings: boolean; exact: number; combined: number; monthly: number; familyText: string };
export type CalculateResult = {
  hasRatings: boolean;
  exact: number;
  combined: number;
  bilateral: { groupValue: number; factor: number; value: number; ratingIndexes: number[] } | null;
  excludedIndexes: number[];
  sorted: number[];
  segments: { rating: number; width: number }[];
  steps: string[];
  pay: { monthly: number; yearly: number; lines: PayLine[] };
  familyBelow30: boolean;
  next: { target: number; pointsAway: number; needOneRating: number | null; targetMonthly: number; increase: number; lowEdge: number; highEdge: number; progress: number } | null;
};
export type NextResult = { summary: Summary; target: number; needed: number; answer: string; sub: string; progress: number; rows: { add: number; rating: number; monthly: number; increase: number; hit: boolean }[] };
export type WhatIfResult = { summary: Summary; newRating: number; cards: { title: string; monthly: number; yearly: number; sub: string }[] };
export type AbroadResult = { summary: Summary; country: Country; verdict: string; payPct: number; modestPct: number; comfortablePct: number };
export type BackPayResult = {
  status: 'ok' | 'empty' | 'tooEarly' | 'badEnd';
  message: string;
  total: number;
  byYear: { year: number; months: number; total: number }[];
  months: { label: string; rating: number; amount: number }[];
};
export type PayChart = { year: number; lastUpdatedLabel: string; effectiveLabel: string; colaLabel: string; columns: string[]; rows: { rating: number; values: number[]; shade: number[] }[] };

// ---------------- constants & number helpers ----------------
export const TENS = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
export const LIMB_NAMES: Record<string, string> = { la: 'left arm', ra: 'right arm', ll: 'left leg', rl: 'right leg' };
export const MAX_RATINGS = 20;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const LONG_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const NONE: Family = { married: false, aa: false, kids: 0, school: 0, parents: 0 };

// Halves round up, like the VA table (and JavaScript's Math.round for positive numbers).
const round10 = (x: number) => Math.round(x / 10) * 10;
// Round to cents, halves away from zero (matches the .NET engine's MidpointRounding.AwayFromZero).
export const cents = (x: number) => Math.sign(x) * Math.round(Math.abs(x) * 100 + 1e-9) / 100;
// One decimal, trailing zero dropped: 3.5 -> "3.5", 15 -> "15".
const oneDecimal = (x: number) => String(Math.sign(x) * Math.round(Math.abs(x) * 10 + 1e-9) / 10);

export function money(n: number) {
  const neg = n < 0;
  const [whole, c] = Math.abs(n).toFixed(2).split('.');
  return `${neg ? '-' : ''}$${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${c}`;
}

export const isMonth = (s: string | null | undefined): s is string => typeof s === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(s);
const monthIndex = (s: string) => +s.slice(0, 4) * 12 + +s.slice(5) - 1;
const monthLabel = (i: number) => `${MONTHS[i % 12]} ${Math.floor(i / 12)}`;

// ---------------- input cleaning ----------------
const clamp = (n: unknown, lo: number, hi: number) => {
  const x = Number(n);
  return Math.max(lo, Math.min(hi, Number.isFinite(x) ? Math.trunc(x) : lo));
};

export function cleanRatings(list: { v: number; limb?: string | null }[] | null | undefined): Rating[] {
  const out: Rating[] = [];
  let id = 1;
  for (const r of (list ?? []).slice(0, MAX_RATINGS)) {
    if (!r || !TENS.includes(Number(r.v))) continue;
    const limb = (r.limb && Object.prototype.hasOwnProperty.call(LIMB_NAMES, r.limb) ? r.limb : '') as Limb;
    out.push({ id: id++, v: Number(r.v), limb });
  }
  return out;
}

export function cleanFamily(f: Partial<Family> | null | undefined): Family {
  if (!f) return NONE;
  const married = !!f.married;
  return { married, aa: married && !!f.aa, kids: clamp(f.kids, 0, 12), school: clamp(f.school, 0, 12), parents: clamp(f.parents, 0, 2) };
}

export function familyText(d: Family) {
  const fam: string[] = [];
  if (d.married) fam.push(d.aa ? 'Married (A&A)' : 'Married');
  if (d.kids) fam.push(`${d.kids} child${d.kids > 1 ? 'ren' : ''} under 18`);
  if (d.school) fam.push(`${d.school} in school 18–23`);
  if (d.parents) fam.push(`${d.parents} parent${d.parents > 1 ? 's' : ''}`);
  return fam.join(' · ');
}

// ---------------- 38 CFR 4.25: combined ratings ----------------
// Sort high to low; each rating applies to the "healthy" part that is left. Whole-number rounding at every step.
export function combine(values: number[], steps?: string[]) {
  let c = 0;
  for (const v of [...values].sort((a, b) => b - a)) {
    const healthy = 100 - c;
    const add = (v * healthy) / 100;
    const next = Math.round(c + add);
    steps?.push(c === 0
      ? `${v}% of 100 healthy = ${v}. Combined: ${next}, ${100 - next} healthy left.`
      : `${v}% of the ${healthy} healthy left = ${oneDecimal(add)}. Combined: ${next}, ${100 - next} healthy left.`);
    c = next;
  }
  return c;
}

// 38 CFR 4.25 Table I, cell for cell: rows are the combined value so far (19 to 94), columns the next rating (10 to 90).
export const TABLE_ROWS = Array.from({ length: 76 }, (_, i) => 19 + i);
export const TABLE_COLS = [10, 20, 30, 40, 50, 60, 70, 80, 90];
export const tableCell = (row: number, col: number) => Math.round(row + (col * (100 - row)) / 100);

// The Table I cells a list of ratings passes through, in order. Empty for a single rating or 10 + 10 (the table's headnote).
export function tablePath(values: number[]) {
  const sorted = [...values].sort((a, b) => b - a);
  const path: { row: number; col: number; value: number }[] = [];
  let c = sorted[0] ?? 0;
  for (const v of sorted.slice(1)) {
    const value = tableCell(c, v);
    if (TABLE_ROWS.includes(c) && TABLE_COLS.includes(v)) path.push({ row: c, col: v, value });
    c = value;
  }
  return path;
}

type Bilateral = { G: number; F: number; gv: number; ids: Set<number> };
type Calc = { exact: number; combined: number; bil: Bilateral | null; sorted: number[]; excluded: number[] };

function bilateralGroup(ratings: Rating[]) {
  const has = (l: Limb) => ratings.some((r) => r.limb === l);
  const arms = has('la') && has('ra');
  const legs = has('ll') && has('rl');
  return { arms, legs, group: ratings.filter((r) => (arms && (r.limb === 'la' || r.limb === 'ra')) || (legs && (r.limb === 'll' || r.limb === 'rl'))) };
}

export function createEngine(data: RatesData, countries: Country[] = []) {
  const R: Record<number, RateRow> = {};
  for (const k of Object.keys(data.rates)) R[+k] = data.rates[k];

  // Base (veteran alone) rate by year, for back pay.
  const BASE: Record<number, Record<number, number>> = {};
  for (const [y, row] of Object.entries(data.history ?? {})) {
    if (y.startsWith('_') || typeof row !== 'object') continue;
    BASE[+y] = {};
    for (const [k, v] of Object.entries(row)) BASE[+y][+k] = v;
  }
  BASE[data.year] = {};
  for (const k of Object.keys(R)) BASE[data.year][+k] = R[+k].base;
  const years = Object.keys(BASE).map(Number);
  const minYear = Math.min(...years);
  const maxYear = Math.max(...years);
  // Rates for year Y take effect December 1 of year Y-1.
  const earliestIndex = (minYear - 1) * 12 + 11;

  // One pass of the combined-ratings math, with the bilateral factor (38 CFR 4.26).
  function calcPlain(ratings: Rating[], steps?: string[]): Calc {
    const { arms, legs, group } = bilateralGroup(ratings);
    const ids = new Set(group.map((r) => r.id));
    const vals = ratings.filter((r) => !ids.has(r.id)).map((r) => r.v);
    let bil: Bilateral | null = null;
    if (group.length >= 2) {
      const G = combine(group.map((r) => r.v));
      const F = G / 10;
      const gv = Math.round(G + F);
      bil = { G, F, gv, ids };
      steps?.push(`Bilateral: your ${arms && legs ? 'arm and leg' : arms ? 'arm' : 'leg'} ratings (${group.map((r) => r.v + '%').join(', ')}) combine to ${G}. Add 10% of that (${oneDecimal(F)}) = ${gv}. That counts as one ${gv}% rating.`);
      vals.unshift(gv);
    }
    const sorted = [...vals].sort((a, b) => b - a);
    steps?.push(`Start at 100% healthy. Sort ratings highest to lowest: ${sorted.map((v) => v + '%').join(', ')}.`);
    const exact = combine(vals, steps);
    return { exact, combined: Math.min(100, round10(exact)), bil, sorted, excluded: [] };
  }

  const without = (ratings: Rating[], excl: Set<number>) => ratings.map((r) => (excl.has(r.id) ? { ...r, limb: '' as Limb } : r));

  // 38 CFR 4.26(d): the bilateral factor can be skipped for one or more disabilities when that gives a
  // higher combined rating. Try every way of leaving ratings out; switch only when the final rating is higher.
  function calc(ratings: Rating[], steps?: string[]): Calc {
    const { group } = bilateralGroup(ratings);
    let best = calcPlain(ratings);
    let bestExcl = new Set<number>();
    if (group.length >= 2) {
      const n = Math.min(group.length, 12);
      for (let mask = 1; mask < 1 << n; mask++) {
        const excl = new Set<number>();
        for (let i = 0; i < n; i++) if (mask & (1 << i)) excl.add(group[i].id);
        const alt = calcPlain(without(ratings, excl));
        const better =
          alt.combined > best.combined ||
          (alt.combined === best.combined && bestExcl.size > 0 &&
            (alt.exact > best.exact || (alt.exact === best.exact && excl.size < bestExcl.size)));
        if (better) { best = alt; bestExcl = excl; }
      }
    }
    if (steps && bestExcl.size) {
      const left = ratings.filter((r) => bestExcl.has(r.id)).map((r) => `${r.v}% ${LIMB_NAMES[r.limb] ?? ''}`.trim());
      steps.push(`Leaving your ${left.join(' and ')} rating out of the bilateral group gives a higher rating, so we did (38 CFR § 4.26(d)).`);
    }
    const res = steps ? calcPlain(without(ratings, bestExcl), steps) : best;
    return { ...res, excluded: ratings.filter((r) => bestExcl.has(r.id)).map((r) => r.id) };
  }

  // Monthly pay for a rating and family, from the current year's table.
  function pay(rating: number, d: Family): { total: number; lines: PayLine[] } {
    const t = R[rating];
    if (!rating || !t) return { total: 0, lines: [] };
    let total = t.base;
    const lines: PayLine[] = [{ label: `${rating}% base`, amount: t.base, isAddOn: false }];
    if (rating < 30) return { total, lines };
    const add = (label: string, v: number | undefined) => {
      if (!v || v <= 0) return;
      total += v;
      lines.push({ label, amount: v, isAddOn: true });
    };
    if (d.married) add('Spouse', t.spouse);
    if (d.married && d.aa) add('Spouse Aid & Attendance', t.spouseAA);
    if (d.kids + d.school > 0) {
      add('First child', d.married ? t.childWithSpouse : t.child);
      const k = d.kids > 0 ? d.kids - 1 : 0;
      const s = d.kids > 0 ? d.school : d.school - 1;
      add(`Additional child under 18 ×${k}`, k * (t.additionalChild ?? 0));
      add(`Child 18–23 in school ×${s}`, s * (t.schoolChild ?? 0));
    }
    add(`Dependent parent ×${d.parents}`, d.parents * (t.parent ?? 0));
    return { total, lines };
  }

  // Earlier years: scale the family add-ons from the current table by that year's base ratio.
  function rateFor(year: number, rating: number, d: Family) {
    const y = Math.min(maxYear, Math.max(minYear, year));
    const pCur = pay(rating, d).total;
    const bCur = R[rating].base;
    const by = BASE[y][rating];
    return by + (pCur - bCur) * (by / bCur);
  }

  function summary(ratings: Rating[], d: Family): Summary {
    const res = calc(ratings);
    return { hasRatings: ratings.length > 0, exact: res.exact, combined: res.combined, monthly: cents(pay(res.combined, d).total), familyText: familyText(d) };
  }

  // ---- calculator ----
  function calculate(ratings: Rating[], d: Family): CalculateResult {
    const has = ratings.length > 0;
    const steps: string[] = [];
    const res = calc(ratings, steps);
    const p = pay(res.combined, d);
    if (has) steps.push(`${res.exact} rounds to the nearest 10: ${res.combined}%.`);

    const segments: { rating: number; width: number }[] = [];
    let c = 0;
    for (const v of res.sorted) {
      const n = Math.round(c + (v * (100 - c)) / 100);
      segments.push({ rating: v, width: n - c });
      c = n;
    }

    const hasFamily = d.married || d.kids > 0 || d.school > 0 || d.parents > 0;
    let next: CalculateResult['next'] = null;
    if (has) {
      const target = res.combined + 10;
      const lowEdge = Math.max(0, res.combined - 5);
      const highEdge = res.combined + 5;
      let need: number | null = null;
      if (res.combined < 100) {
        for (const v of TENS) if (calc([...ratings, { id: -1, v, limb: '' }]).combined >= target) { need = v; break; }
      }
      const targetPay = res.combined < 100 ? pay(Math.min(100, target), d).total : p.total;
      const progress = Math.max(4, Math.min(100, ((res.exact - lowEdge) * 100) / (highEdge - lowEdge)));
      next = { target: Math.min(100, target), pointsAway: highEdge - res.exact, needOneRating: need, targetMonthly: cents(targetPay), increase: cents(targetPay - p.total), lowEdge, highEdge, progress };
    }

    return {
      hasRatings: has,
      exact: res.exact,
      combined: res.combined,
      bilateral: res.bil ? { groupValue: res.bil.G, factor: res.bil.F, value: res.bil.gv, ratingIndexes: [...res.bil.ids].map((id) => id - 1).sort((a, b) => a - b) } : null,
      excludedIndexes: res.excluded.map((id) => id - 1),
      sorted: res.sorted,
      segments,
      steps,
      pay: { monthly: cents(p.total), yearly: cents(p.total * 12), lines: p.lines.map((l) => ({ ...l, amount: cents(l.amount) })) },
      familyBelow30: has && res.combined > 0 && res.combined < 30 && hasFamily,
      next,
    };
  }

  // ---- next rating finder ----
  function nextRating(ratings: Rating[], d: Family, requested: number | null): NextResult {
    const targets = [70, 80, 90, 100];
    const has = ratings.length > 0;
    const res = calc(ratings);
    const p = pay(res.combined, d);
    const T = requested != null && targets.includes(requested) ? requested : (targets.find((t) => t > res.combined) ?? 100);
    const needed = T === 100 ? 95 : T - 5;

    let answer = 'Add your ratings first.';
    let sub = 'Go to the Calculator and tap your ratings.';
    let progress = 0;
    if (has) {
      let msg: string | null = null;
      if (res.combined >= T) msg = `You’re already at ${res.combined}%.`;
      else {
        for (let n = 1; n <= 3 && !msg; n++) {
          for (const v of TENS) {
            const extra = Array.from({ length: n }, () => ({ id: -1, v, limb: '' as Limb }));
            if (calc([...ratings, ...extra]).combined >= T) {
              msg = n === 1 ? `To reach ${T}%, you’d need one more condition rated at least ${v}%.` : `To reach ${T}%, you’d need ${n} more conditions rated at least ${v}% each.`;
              break;
            }
          }
        }
      }
      answer = msg ?? `Reaching ${T}% would take several more conditions.`;
      sub = res.combined >= T ? `Your exact value is ${res.exact}.` : `Your exact value is ${res.exact}. It has to reach ${needed} to round up to ${T}%.`;
      progress = Math.min(100, Math.round((res.exact * 100) / needed));
    }

    const rows = TENS.map((v) => {
      const r2 = calc([...ratings, { id: -1, v, limb: '' }]).combined;
      const pp = pay(r2, d).total;
      return { add: v, rating: r2, monthly: cents(pp), increase: cents(pp - p.total), hit: has && r2 >= T && res.combined < T };
    });
    return { summary: summary(ratings, d), target: T, needed, answer, sub, progress, rows };
  }

  // ---- what-if ----
  function whatIf(ratings: Rating[], s: Family, newV: number): WhatIfResult {
    if (!TENS.includes(newV)) newV = 20;
    const has = ratings.length > 0;
    const res = calc(ratings);
    const p = pay(res.combined, s);
    const dv = (f: Family) => pay(res.combined, f).total - p.total;
    const fam30 = res.combined >= 30 ? null : 'Family amounts start at 30%.';
    const cards: WhatIfResult['cards'] = [];
    const add = (title: string, m: number, sub: string) => cards.push({ title, monthly: cents(m), yearly: cents(m * 12), sub });

    if (!s.married) add('Get married', dv({ ...s, married: true }), fam30 ?? `Pay becomes ${money(p.total + dv({ ...s, married: true }))}/month.`);
    else {
      if (!s.aa) add('Spouse needs Aid & Attendance', dv({ ...s, aa: true }), fam30 ?? 'Added once the VA approves it.');
      add('No longer married', dv({ ...s, married: false, aa: false }), 'The VA removes the spouse amount.');
    }
    add('Add a child under 18', dv({ ...s, kids: s.kids + 1 }), fam30 ?? `${s.kids + s.school === 0 ? 'First child' : 'Additional child'} at ${res.combined}%.`);
    if (s.kids > 0) {
      add('A child turns 18 and stays in school', dv({ ...s, kids: s.kids - 1, school: s.school + 1 }), fam30 ?? 'Paid until 23 if in an approved school program.');
      add('A child turns 18 and leaves school', dv({ ...s, kids: s.kids - 1 }), 'Payment for that child ends.');
    }
    if (s.school > 0) add('A child finishes school or turns 23', dv({ ...s, school: s.school - 1 }), 'Payment for that child ends.');
    if (s.parents < 2) add('Add a dependent parent', dv({ ...s, parents: s.parents + 1 }), fam30 ?? 'A parent who relies on you financially.');

    const nc = calc([...ratings, { id: -1, v: newV, limb: '' }]).combined;
    add(`Add a new ${newV}% condition`, pay(nc, s).total - p.total, `Combined rating ${res.combined}% → ${nc}%.`);
    if (res.combined < 100 && has) add(`Combined rating goes up to ${res.combined + 10}%`, pay(res.combined + 10, s).total - p.total, 'Same family, next rating.');
    if (res.combined > 10) add(`Combined rating goes down to ${res.combined - 10}%`, pay(res.combined - 10, s).total - p.total, 'Same family, one rating lower.');
    return { summary: summary(ratings, s), newRating: newV, cards };
  }

  // ---- abroad ----
  function abroad(ratings: Rating[], d: Family, key: string | null): AbroadResult | null {
    const C = countries.find((c) => c.key === key) ?? countries[0];
    if (!C) return null;
    const sum = summary(ratings, d);
    const pp = sum.monthly;
    const scaleMax = Math.max(C.comfortable * 1.4, pp * 1.05, 1);
    const verdict =
      !sum.hasRatings || pp === 0 ? 'Add your ratings to see what your payment covers.'
      : pp >= C.comfortable ? `In ${C.name}, ${money(pp)}/month covers a comfortable budget with about ${money(pp - C.comfortable)} to spare.`
      : pp >= C.modest ? `In ${C.name}, ${money(pp)}/month covers a modest budget, ${money(C.comfortable - pp)} short of comfortable.`
      : `In ${C.name}, ${money(pp)}/month is ${money(C.modest - pp)} short of a modest budget.`;
    return { summary: sum, country: C, verdict, payPct: Math.min(100, (pp / scaleMax) * 100), modestPct: (C.modest / scaleMax) * 100, comfortablePct: (C.comfortable / scaleMax) * 100 };
  }

  // ---- back pay: first payment is the month after the effective date; Dec 1 brings the new year's rates ----
  function backPay(rows: { from: string; v: number }[], endMonth: string | null, d: Family): BackPayResult {
    const empty = (status: BackPayResult['status']) => ({ status, total: 0, months: [] as BackPayResult['months'], byYear: [] as BackPayResult['byYear'] });
    const valid = rows.filter((r) => isMonth(r.from) && R[r.v]).sort((a, b) => monthIndex(a.from) - monthIndex(b.from));
    let out: Omit<BackPayResult, 'message'>;
    if (!valid.length || !isMonth(endMonth)) out = empty('empty');
    else {
      const startI = monthIndex(valid[0].from) + 1;
      const endI = monthIndex(endMonth);
      if (startI < earliestIndex) out = empty('tooEarly');
      else if (endI < startI) out = empty('badEnd');
      else {
        let total = 0;
        const months: BackPayResult['months'] = [];
        const byYear = new Map<number, { n: number; t: number }>();
        for (let i = startI; i <= endI && months.length < 600; i++) {
          const active = valid.filter((x) => monthIndex(x.from) + 1 <= i).pop();
          if (!active) continue;
          const rateYear = i % 12 === 11 ? Math.floor(i / 12) + 1 : Math.floor(i / 12);
          const amt = rateFor(rateYear, active.v, d);
          total += amt;
          months.push({ label: monthLabel(i), rating: active.v, amount: amt });
          const y = Math.floor(i / 12);
          const cur = byYear.get(y) ?? { n: 0, t: 0 };
          byYear.set(y, { n: cur.n + 1, t: cur.t + amt });
        }
        out = {
          status: 'ok',
          total: cents(total),
          months: months.map((m) => ({ ...m, amount: cents(m.amount) })),
          byYear: [...byYear.entries()].sort((a, b) => a[0] - b[0]).map(([year, v]) => ({ year, months: v.n, total: cents(v.t) })),
        };
      }
    }
    const first = out.months[0];
    const last = out.months[out.months.length - 1];
    const message = {
      empty: 'Pick the month your claim was filed to see an estimate.',
      tooEarly: `Earliest date supported is ${LONG_MONTHS[earliestIndex % 12]} ${Math.floor(earliestIndex / 12)}.`,
      badEnd: 'The decision month needs to be after the month you filed.',
      ok: first ? `${out.months.length} month${out.months.length > 1 ? 's' : ''}, ${first.label} to ${last.label}.` : 'No months to estimate yet.',
    }[out.status];
    return { ...out, message };
  }

  // ---- pay chart ----
  const CHART_COLS: [string, Family][] = [
    ['Alone', NONE],
    ['With spouse', { ...NONE, married: true }],
    ['Spouse + 1 child', { ...NONE, married: true, kids: 1 }],
    ['1 child, no spouse', { ...NONE, kids: 1 }],
    ['Spouse + 1 parent', { ...NONE, married: true, parents: 1 }],
    ['Spouse, child, 2 parents', { ...NONE, married: true, kids: 1, parents: 2 }],
  ];
  function payChart(): PayChart {
    const grid = TENS.map((r) => CHART_COLS.map(([, f]) => pay(r, f).total));
    const flat = grid.flat();
    const mn = Math.min(...flat);
    const mx = Math.max(...flat);
    return {
      year: data.year,
      lastUpdatedLabel: data.lastUpdatedLabel,
      effectiveLabel: data.effectiveLabel,
      colaLabel: data.colaLabel,
      columns: CHART_COLS.map(([l]) => l),
      rows: TENS.map((r, i) => ({
        rating: r,
        values: grid[i].map(cents),
        // 0..1 shade, eased so the low end isn't all one colour
        shade: grid[i].map((v) => Math.round(Math.pow((v - mn) / (mx - mn), 0.55) * 10000) / 10000),
      })),
    };
  }

  const earliestBackPayMonth = `${Math.floor(earliestIndex / 12)}-${String((earliestIndex % 12) + 1).padStart(2, '0')}`;

  return { data, countries, calc, calcPlain, pay, rateFor, summary, calculate, nextRating, whatIf, abroad, backPay, payChart, earliestBackPayMonth, minYear, maxYear };
}

export type Engine = ReturnType<typeof createEngine>;

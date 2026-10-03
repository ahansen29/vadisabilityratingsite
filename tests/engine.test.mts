// Rating math, pay and back pay checks: worked examples from VA sources and the published 2026 rate table.
// Same cases as backend/tests (EngineTests.cs), run against the engine the website uses.
// Run: npm test
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { cleanFamily, cleanRatings, combine, createEngine, TABLE_COLS, TABLE_ROWS, tableCell, tablePath, type Family, type Limb, type Rating } from '../src/engine/engine.ts';

const data = (f: string) => JSON.parse(readFileSync(new URL(`../src/data/${f}`, import.meta.url), 'utf8'));
const E = createEngine(data('rates.json'), data('abroad.json').countries);

const R = (...vs: number[]): Rating[] => vs.map((v, i) => ({ id: i + 1, v, limb: '' }));
const L = (...pairs: [number, Limb][]): Rating[] => pairs.map(([v, limb], i) => ({ id: i + 1, v, limb }));
const C = (r: Rating[]) => { const x = E.calc(r); return [x.exact, x.combined]; };
const F = (f: Partial<Family> = {}): Family => ({ married: false, aa: false, kids: 0, school: 0, parents: 0, ...f });
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 0.005, `${a} ≈ ${b}`);

describe('combined ratings (38 CFR 4.25)', () => {
  const cases: [number[], number, number, string][] = [
    [[60, 30], 72, 70, 'VA.gov example'],
    [[40, 20], 52, 50, 'Veterans United example'],
    [[10, 10], 19, 20, 'Hill & Ponton example'],
    [[50, 50, 20, 20], 84, 80, 'Hill & Ponton example'],
    [[50, 50], 75, 80, '50 + 50 is not 100'],
    [[50, 30], 65, 70, 'RateMyVSO example'],
    [[60, 30, 10], 75, 80, 'VA table: 72 and 10 -> 75'],
    [[10, 30, 60], 75, 80, 'order does not matter'],
    [[100], 100, 100, 'single 100'],
    [[], 0, 0, 'nothing entered'],
    [[90, 50], 95, 100, '95 rounds up to 100'],
  ];
  for (const [vs, exact, combined, name] of cases) it(`${vs.join(' + ') || 'none'} = ${exact} -> ${combined} (${name})`, () => assert.deepEqual(C(R(...vs)), [exact, combined]));
  it('84 rounds down, 85 rounds up', () => assert.deepEqual([C(R(80, 20))[1], C(R(70, 50))[1]], [80, 90]));
  it('combine() matches the steps wording', () => {
    const steps: string[] = [];
    combine([50, 30, 10], steps);
    assert.equal(steps[2], '10% of the 35 healthy left = 3.5. Combined: 69, 31 healthy left.');
  });
});

describe('bilateral factor (38 CFR 4.26)', () => {
  it('legs 30+20 -> 44, +10% = 48; with 50 and 10 -> 77 -> 80', () => {
    const r = E.calc(L([50, ''], [30, 'll'], [20, 'rl'], [10, '']));
    assert.deepEqual([r.bil?.G, r.bil?.gv, r.exact, r.combined], [44, 48, 77, 80]);
  });
  it('one leg only: no factor', () => assert.deepEqual(C(L([30, 'll'], [20, ''])), [44, 40]));
  it('left arm only: no factor', () => assert.equal(E.calc(L([30, 'la'], [20, 'll'])).bil, null));
  it('arms and legs all rated: one group', () => assert.equal(E.calc(L([30, 'la'], [20, 'ra'], [10, 'll'], [10, 'rl'])).bil?.G, 55));
});

describe('38 CFR 4.26(d): skip the bilateral factor when it pays more', () => {
  const dCase = L([10, 'll'], [10, 'rl'], [90, ''], [30, '']);
  it('plain bilateral math gives 94 -> 90', () => { const p = E.calcPlain(dCase); assert.deepEqual([p.exact, p.combined], [94, 90]); });
  it('rule (d) gives 95 -> 100 and explains itself', () => {
    const steps: string[] = [];
    const r = E.calc(dCase, steps);
    assert.deepEqual([r.exact, r.combined, r.excluded.length, r.bil], [95, 100, 1, null]);
    assert.ok(steps.some((s) => s.includes('4.26(d)')));
  });
  it('same final rating keeps the group', () => assert.equal(E.calc(L([50, ''], [30, 'll'], [20, 'rl'], [10, ''])).excluded.length, 0));
  it('never lowers a rating, and sometimes raises it', () => {
    const vals = [10, 20, 30, 40, 50, 60, 70, 80, 90];
    let worse = 0, helped = 0;
    for (const a of vals) for (const b of vals) for (const o of [0, 10, 30, 50, 70, 90]) for (const o2 of [0, 20, 40]) for (const [x, y] of [['la', 'ra'], ['ll', 'rl']] as [Limb, Limb][]) {
      const rs = L([a, x], [b, y], ...(o ? [[o, ''] as [number, Limb]] : []), ...(o2 ? [[o2, ''] as [number, Limb]] : []));
      const withRule = E.calc(rs).combined, plain = E.calcPlain(rs).combined;
      if (withRule < plain) worse++;
      if (withRule > plain) helped++;
    }
    assert.equal(worse, 0);
    assert.ok(helped > 0);
  });
});

describe('pay (2026 table)', () => {
  const cases: [number, Partial<Family>, number][] = [
    [10, {}, 180.42], [20, { married: true, kids: 3, parents: 2 }, 356.66], [100, {}, 3938.58],
    [100, { married: true }, 4158.17], [100, { married: true, kids: 1 }, 4318.99], [100, { kids: 1 }, 4085.43],
    [100, { parents: 1 }, 4114.82], [100, { parents: 2 }, 4291.06], [100, { married: true, aa: true }, 4359.58],
    [100, { married: true, kids: 1, parents: 1 }, 4495.23], [100, { married: true, kids: 1, parents: 2 }, 4671.47],
    [100, { kids: 1, parents: 2 }, 4437.91], [30, { married: true }, 617.47], [30, { kids: 1 }, 596.47],
    [30, { married: true, kids: 1 }, 666.47], [30, { married: true, kids: 1, parents: 2 }, 770.47], [30, { parents: 1 }, 604.47],
    [30, { married: true, aa: true }, 678.47], [50, { married: true, kids: 1 }, 1322.9], [90, { married: true, kids: 1, parents: 2 }, 3020.3],
    [70, { married: true, kids: 2, school: 1 }, 2396.45], [80, { kids: 1, school: 1 }, 2102.15 + 117 + 281],
  ];
  for (const [rating, f, want] of cases) it(`${rating}% ${JSON.stringify(f)} = ${want}`, () => near(E.pay(rating, F(f)).total, want));
});

describe('back pay', () => {
  it('uses each year’s rates (Apr–Nov 2024 at 2024 rates, Dec 2024 at 2025 rates)', () => {
    const bp = E.backPay([{ from: '2024-03', v: 30 }], '2024-12', F());
    assert.equal(bp.months.length, 9);
    near(bp.total, 8 * 524.31 + 537.42);
  });
  it('a rating change takes effect the month after', () => {
    const bp = E.backPay([{ from: '2024-03', v: 30 }, { from: '2025-06', v: 50 }], '2026-10', F());
    assert.equal(bp.months.find((m) => m.label === 'Jun 2025')?.rating, 30);
    assert.equal(bp.months.find((m) => m.label === 'Jul 2025')?.rating, 50);
    near(bp.months.find((m) => m.label === 'Dec 2025')!.amount, 1132.9);
  });
  const status: [string, string, string][] = [['2023-06', '2024-12', 'tooEarly'], ['2025-06', '2025-06', 'badEnd'], ['', '2025-06', 'empty'], ['abc', '2025-06', 'empty']];
  for (const [from, end, want] of status) it(`${from || 'blank'} → ${end}: ${want}`, () => assert.equal(E.backPay([{ from, v: 30 }], end, F()).status, want));
});

describe('tool results', () => {
  it('calculator example: bilateral legs, 80%, family pay, next target 90%', () => {
    const r = E.calculate(cleanRatings([{ v: 50 }, { v: 30, limb: 'll' }, { v: 20, limb: 'rl' }, { v: 10 }]), cleanFamily({ married: true, kids: 1 }));
    assert.deepEqual([r.exact, r.combined, r.bilateral?.ratingIndexes, r.next?.target], [77, 80, [1, 2], 90]);
    near(r.pay.monthly, 2102.15 + 175 + 129);
  });
  it('bad input is cleaned: bad ratings dropped, A&A needs a spouse, kids clamped to 12', () => {
    const r = E.calculate(cleanRatings([{ v: 55 }, { v: 30, limb: 'tail' }]), cleanFamily({ married: false, aa: true, kids: 99, parents: -4 }));
    assert.deepEqual(r.pay.lines.map((l) => l.label), ['30% base', 'First child', 'Additional child under 18 ×11']);
  });
  it('next rating defaults to the next target', () => assert.equal(E.nextRating(R(60, 30), F(), null).target, 80));
  it('50 countries, 6 shown as buttons, any one selectable', () => {
    assert.equal(E.countries.length, 50);
    assert.equal(E.countries.filter((c) => c.popular).length, 6);
    assert.equal(E.abroad(R(80), F(), 'es')?.country.name, 'Spain');
  });
});

describe('combined ratings table (38 CFR 4.25 Table I)', () => {
  // Rows copied from the official table on eCFR (2026). Columns: +10 ... +90.
  const official: Record<number, number[]> = {
    19: [27, 35, 43, 51, 60, 68, 76, 84, 92],
    20: [28, 36, 44, 52, 60, 68, 76, 84, 92],
    50: [55, 60, 65, 70, 75, 80, 85, 90, 95],
    70: [73, 76, 79, 82, 85, 88, 91, 94, 97],
    85: [87, 88, 90, 91, 93, 94, 96, 97, 99],
    90: [91, 92, 93, 94, 95, 96, 97, 98, 99],
    91: [92, 93, 94, 95, 96, 96, 97, 98, 99],
    92: [93, 94, 94, 95, 96, 97, 98, 98, 99],
    93: [94, 94, 95, 96, 97, 97, 98, 99, 99],
    94: [95, 95, 96, 96, 97, 98, 98, 99, 99],
  };
  it('has rows 19 to 94 and columns 10 to 90, like the official table', () => {
    assert.deepEqual([TABLE_ROWS[0], TABLE_ROWS.at(-1), TABLE_ROWS.length], [19, 94, 76]);
    assert.deepEqual(TABLE_COLS, [10, 20, 30, 40, 50, 60, 70, 80, 90]);
  });
  for (const [row, vals] of Object.entries(official))
    it(`row ${row} matches`, () => assert.deepEqual(TABLE_COLS.map((c) => tableCell(+row, c)), vals));
  it('agrees with combine() for every two-rating pair', () => {
    for (const r of TABLE_ROWS) for (const c of TABLE_COLS) if (c <= r) assert.equal(tableCell(r, c), combine([r, c]));
  });
  it('70, 50, 30 and five 10s walk the table to 95 (rounds to 100%)', () => {
    const path = tablePath([70, 50, 10, 10, 10, 10, 30, 10]);
    assert.deepEqual(path.map((p) => [p.row, p.col, p.value]), [[70, 50, 85], [85, 30, 90], [90, 10, 91], [91, 10, 92], [92, 10, 93], [93, 10, 94], [94, 10, 95]]);
    assert.deepEqual(C(R(70, 50, 10, 10, 10, 10, 30, 10)), [95, 100]);
  });
  it('10 + 10 is the headnote (19), not a table cell', () => {
    assert.deepEqual(tablePath([10, 10]), []);
    assert.deepEqual(tablePath([10, 10, 10]).map((p) => [p.row, p.col, p.value]), [[19, 10, 27]]);
  });
});

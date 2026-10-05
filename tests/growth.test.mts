// Savings and FIRE math for the Extras tools.
// Run: npm test
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { fire, monthlyRate, savings } from '../src/engine/growth.ts';

const near = (a: number, b: number, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `${a} ≈ ${b}`);

describe('savings (HYSA)', () => {
  it('monthly rate compounds back to the APY', () => near(Math.pow(1 + monthlyRate(0.045), 12) - 1, 0.045, 1e-12));

  it('lump sum grows by exactly the APY each year', () => {
    const s = savings({ start: 10000, monthly: 0, apy: 0.04, years: 2, raise: 0 });
    near(s.rows[0].balance, 10400);
    near(s.balance, 10816);
    near(s.deposited, 10000);
  });

  it('no interest: balance is just the deposits', () => {
    const s = savings({ start: 0, monthly: 1000, apy: 0, years: 3, raise: 0 });
    near(s.balance, 36000);
    near(s.interest, 0);
  });

  it('end-of-month deposits match the annuity formula', () => {
    const r = monthlyRate(0.05);
    const fv = 500 * ((Math.pow(1 + r, 120) - 1) / r);
    near(savings({ start: 0, monthly: 500, apy: 0.05, years: 10, raise: 0 }).balance, fv);
  });

  it('a yearly raise grows the deposit after each full year', () => {
    const s = savings({ start: 0, monthly: 100, apy: 0, years: 2, raise: 0.1 });
    near(s.rows[0].deposited, 1200);
    near(s.balance, 1200 + 1320);
  });
});

describe('FIRE with VA pay', () => {
  const base = { spending: 48000, current: 0, monthly: 1000, vaMonthly: 0, investVa: false, ret: 0.05, swr: 0.04 };

  it('target is spending ÷ withdrawal rate', () => near(fire(base).target, 1_200_000));

  it('VA pay lowers the target by VA × 12 ÷ rate', () => {
    const f = fire({ ...base, vaMonthly: 2000 });
    near(f.target, (48000 - 24000) / 0.04);
    near(f.targetWithout, 1_200_000);
    near(f.vaCover, 0.5);
  });

  it('VA pay covering all spending means already there', () => {
    const f = fire({ ...base, spending: 30000, vaMonthly: 3000 });
    assert.equal(f.target, 0);
    assert.equal(f.years, 0);
    assert.equal(f.vaCover, 1);
  });

  it('investing VA pay gets there sooner', () => {
    const a = fire({ ...base, vaMonthly: 1500 });
    const b = fire({ ...base, vaMonthly: 1500, investVa: true });
    assert.ok(b.years! < a.years!);
    assert.ok(a.years! < a.yearsWithout!);
  });

  it('no saving and no growth never gets there', () => assert.equal(fire({ ...base, monthly: 0, ret: 0 }).years, null));
});

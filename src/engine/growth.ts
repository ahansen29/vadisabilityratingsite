// Money-growth math for the Extras tools: a savings account fed by VA pay, and a FIRE (financial
// independence) projection where VA pay covers part of retirement spending. Pure functions, no rates.json.

// Monthly rate that compounds to the given yearly rate (APY or yearly return), e.g. 0.04 -> ~0.00327.
export const monthlyRate = (yearly: number) => Math.pow(1 + yearly, 1 / 12) - 1;

export type SavingsInput = {
  start: number;   // balance today
  monthly: number; // deposit at the end of each month
  apy: number;     // 0.04 = 4% APY
  years: number;
  raise: number;   // yearly increase in the deposit (VA cost-of-living adjustment), 0.025 = 2.5%
};
export type SavingsRow = { year: number; deposited: number; interest: number; balance: number };
export type SavingsResult = { balance: number; deposited: number; interest: number; rows: SavingsRow[] };

export function savings({ start, monthly, apy, years, raise }: SavingsInput): SavingsResult {
  const r = monthlyRate(Math.max(0, apy));
  const n = Math.max(0, Math.min(50, Math.round(years)));
  let balance = Math.max(0, start);
  let deposited = balance;
  let dep = Math.max(0, monthly);
  const rows: SavingsRow[] = [];
  for (let y = 1; y <= n; y++) {
    for (let m = 0; m < 12; m++) {
      balance = balance * (1 + r) + dep;
      deposited += dep;
    }
    rows.push({ year: y, deposited, interest: balance - deposited, balance });
    dep *= 1 + Math.max(0, raise);
  }
  return { balance, deposited, interest: balance - deposited, rows };
}

export type FireInput = {
  spending: number;  // yearly spending in retirement, today's dollars
  current: number;   // invested today
  monthly: number;   // other monthly investing (not counting VA pay)
  vaMonthly: number; // VA disability pay per month
  investVa: boolean; // also invest the VA pay every month until FI
  ret: number;       // yearly return after inflation, 0.05 = 5%
  swr: number;       // safe withdrawal rate, 0.04 = 4%
};
export type FireResult = {
  target: number;         // portfolio needed, counting VA pay as income
  targetWithout: number;  // portfolio needed with no VA pay
  vaCover: number;        // share of spending VA pay covers, 0..1
  years: number | null;   // years to reach target (null = not within MAX_YEARS)
  yearsWithout: number | null; // same, with no VA pay at all
};

export const FIRE_MAX_YEARS = 60;

// Months of saving until the balance reaches the target, in years (to one decimal). null if never.
function yearsTo(target: number, start: number, monthly: number, ret: number): number | null {
  if (start >= target) return 0;
  const r = monthlyRate(ret);
  let b = start;
  for (let m = 1; m <= FIRE_MAX_YEARS * 12; m++) {
    b = b * (1 + r) + monthly;
    if (b >= target) return Math.round((m / 12) * 10) / 10;
  }
  return null;
}

// Everything is in today's dollars: VA pay rises with inflation each December (COLA), so it can be set
// against spending directly, and returns are after inflation.
export function fire({ spending, current, monthly, vaMonthly, investVa, ret, swr }: FireInput): FireResult {
  const spend = Math.max(0, spending);
  const rate = swr > 0 ? swr : 0.04;
  const va = Math.max(0, vaMonthly) * 12;
  const start = Math.max(0, current);
  const save = Math.max(0, monthly);
  const target = Math.max(0, spend - va) / rate;
  const targetWithout = spend / rate;
  return {
    target,
    targetWithout,
    vaCover: spend > 0 ? Math.min(1, va / spend) : 0,
    years: yearsTo(target, start, save + (investVa ? Math.max(0, vaMonthly) : 0), ret),
    yearsWithout: yearsTo(targetWithout, start, save, ret),
  };
}

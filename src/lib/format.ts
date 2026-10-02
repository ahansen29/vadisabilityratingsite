// Money formatting without relying on Intl (not every native JS engine ships full locale data).
export function money(n: number) {
  const neg = n < 0;
  const [whole, cents] = Math.abs(n).toFixed(2).split('.');
  return `${neg ? '-' : ''}$${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${cents}`;
}

// "+$65.00" / "−$65.00"
export const delta = (n: number) => (n < 0 ? '−' : '+') + money(Math.abs(n));

export const isMonth = (s: string) => /^\d{4}-(0[1-9]|1[0-2])$/.test(s);

export function thisMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

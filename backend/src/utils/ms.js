/** Minimal duration parser: "15m", "7d", "30s", "12h" → milliseconds. */
const UNITS = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };

export default function ms(value) {
  if (typeof value === 'number') return value;
  const m = /^(\d+)(s|m|h|d)$/.exec(String(value).trim());
  if (!m) return Number(value) || 0;
  return Number(m[1]) * UNITS[m[2]];
}

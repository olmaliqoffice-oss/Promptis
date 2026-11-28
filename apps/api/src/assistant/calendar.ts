/**
 * Date helpers for the content calendar. Plan dates are local calendar dates (YYYY-MM-DD) in the
 * user's market; Uzbekistan (UTC+5, no DST) is the default and Kazakhstan has used UTC+5 since 2024.
 */
export const MARKET_UTC_OFFSET_MIN = 5 * 60;

/** Local market date for an instant. */
export function localDate(at: Date = new Date(), offsetMin = MARKET_UTC_OFFSET_MIN): string {
  return new Date(at.getTime() + offsetMin * 60_000).toISOString().slice(0, 10);
}

export function addDays(date: string, n: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** UTC instant of a local date + HH:MM (market offset). */
export function localInstant(date: string, time = '09:00', offsetMin = MARKET_UTC_OFFSET_MIN): Date {
  return new Date(new Date(`${date}T${time}:00Z`).getTime() - offsetMin * 60_000);
}

export function monthRange(month: string): { from: string; to: string } {
  const m = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(month);
  if (!m) throw new RangeError('month must be YYYY-MM');
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const last = new Date(Date.UTC(y, mo, 0)).getUTCDate();
  return { from: `${month}-01`, to: `${month}-${String(last).padStart(2, '0')}` };
}

export interface MarketEvent {
  date: string;
  name: string;
  market: 'uz' | 'kz' | 'all';
}

/** Fixed-date occasions sellers and bloggers in UZ/KZ plan content around (MM-DD). */
const FIXED: Array<[string, string, MarketEvent['market']]> = [
  ['01-01', 'Yangi yil', 'all'],
  ['01-14', "Vatan himoyachilari kuni", 'uz'],
  ['02-14', 'Sevishganlar kuni (savdo uchun mavsum)', 'all'],
  ['03-08', 'Xalqaro xotin-qizlar kuni (8-mart)', 'all'],
  ['03-21', "Navro'z", 'all'],
  ['05-09', 'Xotira va qadrlash kuni', 'all'],
  ['06-01', 'Bolalarni himoya qilish kuni', 'all'],
  ['07-06', 'Poytaxt kuni (Astana)', 'kz'],
  ['09-01', 'Mustaqillik kuni', 'uz'],
  ['09-02', "Bilimlar kuni / o'quv yili boshlanishi", 'all'],
  ['10-01', "O'qituvchi va murabbiylar kuni", 'uz'],
  ['10-25', 'Respublika kuni', 'kz'],
  ['11-11', '11.11 onlayn savdo kuni (Uzum, marketpleyslar)', 'all'],
  ['12-08', 'Konstitutsiya kuni', 'uz'],
  ['12-16', 'Mustaqillik kuni', 'kz'],
  ['12-31', 'Yangi yil arafasi', 'all'],
];

/**
 * Islamic holidays move every year; dates below are the expected ones (the Muslim Board confirms
 * them a few days ahead), so the prompt calls them "taxminan".
 */
const MOVING: Record<number, Array<[string, string]>> = {
  2026: [['02-18', 'Ramazon oyi boshlanishi (taxminan)'], ['03-20', 'Ramazon hayiti (taxminan)'], ['05-27', 'Qurbon hayiti (taxminan)']],
  2027: [['02-08', 'Ramazon oyi boshlanishi (taxminan)'], ['03-10', 'Ramazon hayiti (taxminan)'], ['05-16', 'Qurbon hayiti (taxminan)']],
  2028: [['01-28', 'Ramazon oyi boshlanishi (taxminan)'], ['02-27', 'Ramazon hayiti (taxminan)'], ['05-05', 'Qurbon hayiti (taxminan)']],
};

/** "Qora juma": the Friday after the 4th Thursday of November. */
function blackFriday(year: number): string {
  const first = new Date(Date.UTC(year, 10, 1)).getUTCDay(); // 0 Sun..6 Sat
  const firstThu = 1 + ((4 - first + 7) % 7);
  return `${year}-11-${String(firstThu + 21 + 1).padStart(2, '0')}`;
}

/** Occasions between `from` and `from + days` (inclusive), sorted by date. */
export function upcomingEvents(from: string, days: number): MarketEvent[] {
  const to = addDays(from, days);
  const years = [...new Set([Number(from.slice(0, 4)), Number(to.slice(0, 4))])];
  const all: MarketEvent[] = [];
  for (const y of years) {
    for (const [md, name, market] of FIXED) all.push({ date: `${y}-${md}`, name, market });
    for (const [md, name] of MOVING[y] ?? []) all.push({ date: `${y}-${md}`, name, market: 'all' });
    all.push({ date: blackFriday(y), name: 'Qora juma (chegirmalar)', market: 'all' });
  }
  return all.filter((e) => e.date >= from && e.date <= to).sort((a, b) => a.date.localeCompare(b.date));
}

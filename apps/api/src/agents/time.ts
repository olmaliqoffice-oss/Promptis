/** Asia/Tashkent is UTC+5 all year (no DST). */
const TZ_OFFSET_MS = 5 * 3600_000;

/** Start (UTC instant) of the Tashkent calendar day containing `now`. */
export function tashkentDayStart(now = new Date()): Date {
  const local = now.getTime() + TZ_OFFSET_MS;
  return new Date(local - (((local % 86_400_000) + 86_400_000) % 86_400_000) - TZ_OFFSET_MS);
}

export function tashkentDateStr(now = new Date()): string {
  return new Date(now.getTime() + TZ_OFFSET_MS).toISOString().slice(0, 10);
}

export function tashkentHour(now = new Date()): number {
  return new Date(now.getTime() + TZ_OFFSET_MS).getUTCHours();
}

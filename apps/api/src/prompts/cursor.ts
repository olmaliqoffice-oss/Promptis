/** Opaque offset cursor (lists have arbitrary sorts with an id tie-break, so offset paging is stable enough). */
export function encodeCursor(offset: number): string {
  return Buffer.from(JSON.stringify({ o: offset })).toString('base64url');
}

/** Invalid / tampered cursors restart from the beginning. */
export function decodeCursor(cursor: string | undefined): number {
  if (!cursor) return 0;
  try {
    const v = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8')) as { o?: unknown };
    return typeof v.o === 'number' && Number.isSafeInteger(v.o) && v.o >= 0 && v.o <= 100_000 ? v.o : 0;
  } catch {
    return 0;
  }
}

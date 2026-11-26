/** Joins class names, skipping falsy values. Later classes do NOT override earlier ones — avoid conflicts. */
export function cn(...parts: (string | false | null | undefined | 0)[]): string {
  return parts.filter(Boolean).join(' ');
}

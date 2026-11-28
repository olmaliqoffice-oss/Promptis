/** Promtis "Craft & Commerce" palette (warm paper, ink, sunflower + category tints). */
export const C = {
  paper: '#FBF7F0',
  surface: '#FDF9F2',
  ink: '#1F1B16',
  muted: '#6F675C',
  line: '#ECE6DB',
  sunflower: '#FFD50A',
  coral: '#FE5A35',
  violet: '#7C5CFF',
  blue: '#2E8CFE',
  mint: '#1FBF95',
  cream: '#FFF8D6',
} as const;

export const FONT = "'Plus Jakarta Sans', 'Segoe UI', 'Helvetica Neue', Arial, sans-serif";
export const SERIF = "Georgia, 'Times New Roman', serif";
export const MONO = "'JetBrains Mono', Consolas, 'Courier New', monospace";

export const TINTS = [C.coral, C.violet, C.blue, C.mint, C.sunflower] as const;

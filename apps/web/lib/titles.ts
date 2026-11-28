import type { MessageKey } from '@promtis/core';

/** Locale-less route patterns (`:x` = one segment) -> the i18n key of the screen title. */
const ROUTES: [pattern: string, key: MessageKey][] = [
  ['/', 'home.title'],
  ['/prompts', 'prompts.title'],
  ['/prompts/filters', 'prompts.filters.title'],
  ['/prompts/:id', 'prompts.detail.title'],
  ['/prompts/:id/buy', 'prompts.buy.title'],
  ['/create', 'studio.title'],
  ['/create/:id/idea', 'studio.idea.title'],
  ['/create/:id/script', 'studio.script.title'],
  ['/create/:id/style', 'studio.style.title'],
  ['/create/:id/voice', 'studio.voice.title'],
  ['/create/:id/voices', 'studio.voices.title'],
  ['/create/:id/music', 'studio.music.title'],
  ['/create/:id/review', 'studio.review.title'],
  ['/create/:id/progress', 'studio.progress.title'],
  ['/create/:id/result', 'studio.result.title'],
  ['/create/:id/failed', 'studio.failed.title'],
  ['/assistant', 'assistant.title'],
  ['/assistant/chat', 'assistant.chat.title'],
  ['/assistant/plan', 'assistant.plan.title'],
  ['/search', 'home.search.title'],
  ['/notifications', 'home.notifications.title'],
  ['/welcome', 'onboarding.title'],
  ['/wallet', 'wallet.title'],
  ['/wallet/credits', 'wallet.credits.title'],
  ['/wallet/plans', 'wallet.plans.title'],
  ['/profile', 'profile.title'],
  ['/profile/videos', 'profile.videos.title'],
  ['/profile/invite', 'wallet.invite.title'],
  ['/settings', 'profile.settings.title'],
  ['/help', 'profile.help.title'],
  ['/creator', 'creator.title'],
  ['/creator/apply', 'creator.apply.title'],
  ['/creator/prompts/new', 'creator.newPrompt.title'],
  ['/creator/payouts', 'creator.payouts.title'],
];

function matches(pattern: string, path: string): boolean {
  const a = pattern.split('/');
  const b = path.split('/');
  return a.length === b.length && a.every((seg, i) => seg.startsWith(':') || seg === b[i]);
}

/** `/create/123/script` -> `studio.script.title`; null for unknown routes. Pass a locale-less path. */
export function titleKeyFor(path: string): MessageKey | null {
  const clean = path.length > 1 ? path.replace(/\/+$/, '') : path;
  return ROUTES.find(([p]) => matches(p, clean))?.[1] ?? null;
}

/** "Hamyon · Promtis"; the brand alone for unknown routes. */
export function documentTitle(screen: string | null, brand: string): string {
  return screen ? `${screen} · ${brand}` : brand;
}

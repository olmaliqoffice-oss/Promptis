import type { PromptCardData } from '../ui';

/** `PromptCardDTO` from `GET /prompts` (apps/api/src/prompts/prompts.dto.ts). */
export interface PromptItem {
  id: string;
  slug: string | null;
  title: string;
  coverUrl: string | null;
  proofType: 'image' | 'video' | null;
  kind: 'free' | 'open_paid' | 'closed_recipe';
  priceCredits: number;
  isProven: boolean;
  ratingAvg: number;
  ratingCount: number;
  usesCount: number;
  author: { id: string; displayName: string | null; avatarUrl: string | null } | null;
  bodyPreview: string | null;
  type: string;
  models: string[];
  niche: string | null;
  copiesCount: number;
  saved?: boolean;
}

export interface PromptPage {
  items: PromptItem[];
  nextCursor: string | null;
  total: number;
}

const KIND_ICON: Record<string, string> = {
  video: 'movie',
  image: 'image',
  text: 'article',
  music: 'music_note',
  code: 'code',
  business: 'work',
};

export function toCard(p: PromptItem): PromptCardData {
  return {
    id: p.id,
    title: p.title,
    subtitle: p.models[0] ?? p.author?.displayName ?? undefined,
    imageUrl: p.coverUrl,
    price: p.priceCredits,
    proven: p.isProven,
    closed: p.kind === 'closed_recipe',
    rating: p.ratingCount > 0 ? p.ratingAvg : null,
    ratingCount: p.ratingCount,
    uses: p.usesCount,
    kindIcon: KIND_ICON[p.type],
    saved: p.saved,
  };
}

export const FILTER_KEYS = ['type', 'model', 'price', 'rating', 'sort', 'proven'] as const;
export const TYPES = ['video', 'image', 'text', 'music', 'code', 'business'] as const;
export const SORTS = ['popular', 'new', 'rating', 'sales', 'cheap'] as const;
export const PRICE_BANDS = ['free', '1-20', '20-100', '100+'] as const;

import type { PromptCardData } from '../ui/PromptCard';
import type { TemplateCardData } from '../ui/TemplateCard';

/** API card shape (wave-2 contract, same as GET /prompts items). */
export interface PromptCardDTO {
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
}

export interface TemplateDTO {
  id: string;
  slug: string;
  name: string;
  category: string;
  kind: 'template' | 'ai_video';
  previewUrl: string | null;
  pricePer30s: number;
}

export interface SeasonalDTO {
  key: string;
  coverUrl: string | null;
  count: number;
  query: { q?: string; niche?: string };
  items: PromptCardDTO[];
}

export interface HomeDTO {
  greetingName: string | null;
  personalized: boolean;
  forYou: PromptCardDTO[];
  trending: (PromptCardDTO & { weeklyUses: number })[];
  newTemplates: TemplateDTO[];
  seasonal: SeasonalDTO | null;
}

export interface CreatorHitDTO {
  id: string;
  displayName: string;
  handle: string | null;
  avatarUrl: string | null;
  bio: string | null;
  promptsCount: number;
}

export interface SearchDTO {
  q: string;
  prompts: { total: number; items: PromptCardDTO[] };
  templates: { total: number; items: TemplateDTO[] };
  creators: { total: number; items: CreatorHitDTO[] };
  recent: string[];
  popular: string[];
}

export interface NotificationDTO {
  id: string;
  type: string;
  category: 'sales' | 'system';
  title: string;
  body: string;
  link: string | null;
  read: boolean;
  createdAt: string;
}

export interface NotificationsPage {
  items: NotificationDTO[];
  nextCursor: string | null;
  unread: number;
}

const KIND_ICON: Record<string, string> = { video: 'movie', image: 'image' };

/** API card -> kit PromptCard view model. */
export function toCardData(p: PromptCardDTO): PromptCardData {
  return {
    id: p.id,
    title: p.title,
    subtitle: p.author?.displayName ?? undefined,
    imageUrl: p.coverUrl,
    price: p.kind === 'free' ? 0 : p.priceCredits,
    proven: p.isProven,
    closed: p.kind === 'closed_recipe',
    rating: p.ratingCount > 0 ? p.ratingAvg : null,
    ratingCount: p.ratingCount,
    uses: p.usesCount,
    preview: p.bodyPreview ?? undefined,
    kindIcon: p.proofType ? KIND_ICON[p.proofType] : undefined,
  };
}

/** API template -> kit TemplateCard view model. */
export function toTemplateData(tp: TemplateDTO, caption: string): TemplateCardData {
  return { id: tp.id, title: tp.name, coverUrl: tp.previewUrl, price: tp.pricePer30s, caption };
}

/** `/prompts?q=…` or `/prompts?niche=…` for a seasonal collection. */
export function collectionPath(query: SeasonalDTO['query']): string {
  const params = new URLSearchParams();
  if (query.q) params.set('q', query.q);
  if (query.niche) params.set('niche', query.niche);
  const s = params.toString();
  return s ? `/prompts?${s}` : '/prompts';
}

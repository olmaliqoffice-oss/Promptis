import { z } from 'zod';
import { PROMPT_TYPES } from '../db/schema';

/** Card shape for lists (wave-2 contract) + a few extras the Promptlar screen needs. */
export interface PromptCardDTO {
  id: string;
  slug: string | null;
  title: string;
  coverUrl: string | null;
  proofType: 'image' | 'video' | null;
  kind: 'free' | 'open_paid' | 'closed_recipe';
  /** open_paid: price; closed_recipe: author fee per run; free: 0 */
  priceCredits: number;
  /** has at least one result generated in Promtis */
  isProven: boolean;
  ratingAvg: number;
  ratingCount: number;
  usesCount: number;
  author: { id: string; displayName: string | null; avatarUrl: string | null } | null;
  /** free prompts only — paid prompt text never leaves the API */
  bodyPreview: string | null;
  // extras
  type: (typeof PROMPT_TYPES)[number];
  models: string[];
  niche: string | null;
  copiesCount: number;
  /** only when the caller is signed in */
  saved?: boolean;
}

export const SORTS = ['popular', 'new', 'rating', 'sales', 'cheap'] as const;
export const PRICE_BANDS = ['free', '1-20', '20-100', '100+'] as const;

const csv = z
  .string()
  .max(300)
  .transform((s) =>
    s
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean),
  );

const flag = z
  .union([z.literal('1'), z.literal('true'), z.literal('0'), z.literal('false')])
  .transform((v) => v === '1' || v === 'true');

export const listQuery = z.object({
  tab: z.enum(['free', 'market']).optional(),
  sort: z.enum(SORTS).default('popular'),
  q: z.string().trim().max(100).optional(),
  /** one or more comma-separated types */
  type: csv.pipe(z.array(z.enum(PROMPT_TYPES))).optional(),
  model: z.string().trim().max(60).optional(),
  niche: z.string().trim().max(40).optional(),
  price: z.enum(PRICE_BANDS).optional(),
  /** minimum displayed rating, e.g. 4 or 4.5 */
  rating: z.coerce.number().min(0).max(5).optional(),
  /** runs inside Promtis (closed recipes and video prompts) */
  inPromtis: flag.optional(),
  /** has a Promtis-generated proof */
  proven: flag.optional(),
  authorId: z.uuid().optional(),
  cursor: z.string().max(200).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});
export type ListQuery = z.infer<typeof listQuery>;

export const purchaseBody = z.object({
  /** creator's referral code from `?ref=` — 95% share when it is the author's own link */
  ref: z.string().trim().max(40).optional(),
}).default({});

export const COMMENT_CREATE_KINDS = ['comment', 'result', 'variant'] as const;

export const commentBody = z.object({
  kind: z.enum(COMMENT_CREATE_KINDS).default('comment'),
  text: z.string().trim().max(2000).default(''),
  /** uploaded media (`/files/...` url from POST /uploads) for kind=result */
  mediaUrl: z.string().max(500).optional(),
  /** a finished studio project made from this prompt (auto-approved Promtis result) */
  projectId: z.uuid().optional(),
  /** reply to a top-level comment */
  parentId: z.uuid().optional(),
});
export type CommentBody = z.infer<typeof commentBody>;

export const commentsQuery = z.object({
  kind: z.enum(['all', 'comment', 'result', 'variant']).default('all'),
  cursor: z.string().max(200).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const ratingBody = z.object({
  stars: z.number().int().min(1).max(5),
});

export const REPORT_REASONS = ['offensive', 'spam', 'mismatch', 'leak', 'other'] as const;
export const reportBody = z.object({
  reason: z.enum(REPORT_REASONS),
  details: z.string().trim().max(1000).optional(),
});

export const relatedQuery = z.object({
  limit: z.coerce.number().int().min(1).max(20).default(6),
});

export interface CommentDTO {
  id: string;
  kind: 'comment' | 'result' | 'rating' | 'variant';
  text: string;
  mediaUrl: string | null;
  mediaFromPromtis: boolean;
  stars: number | null;
  status: 'visible' | 'pending' | 'hidden' | 'rejected';
  /** only for the caller's own comments */
  statusReason: string | null;
  parentId: string | null;
  createdAt: string;
  user: { id: string; displayName: string | null; avatarUrl: string | null };
  /** written by the prompt's author ("Muallif" badge) */
  isAuthor: boolean;
  isMine: boolean;
  replies?: CommentDTO[];
}

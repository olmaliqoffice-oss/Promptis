/**
 * Text-enum value lists shared by the schema (CHECK constraints) and domain code.
 * Import these instead of re-typing literals so DB and code never drift.
 */
export const USER_ROLES = ['user', 'creator', 'moderator', 'admin'] as const;
export const PERSONAS = ['blogger', 'business', 'creator', 'curious'] as const;
export const POTS = ['cash', 'bonus'] as const;
export const SPEND_PURPOSES = ['service', 'marketplace'] as const;
export const HOLD_STATUSES = ['held', 'settled', 'released'] as const;
export const PAYMENT_PROVIDERS = ['stars', 'click', 'payme', 'test'] as const;
export const PAYMENT_STATUSES = ['pending', 'paid', 'failed', 'refunded'] as const;
export const SUBSCRIPTION_STATUSES = ['active', 'canceled', 'expired'] as const;
export const PROMPT_KINDS = ['free', 'open_paid', 'closed_recipe'] as const;
export const PROMPT_TYPES = ['video', 'image', 'text', 'music', 'code', 'business'] as const;
export const PROMPT_STATUSES = ['draft', 'review', 'published', 'needs_fix', 'rejected', 'hidden'] as const;
export const PROOF_MEDIA_TYPES = ['image', 'video'] as const;
export const PROOF_SOURCES = ['promtis', 'uploaded'] as const;
export const COMMENT_KINDS = ['comment', 'result', 'rating', 'variant'] as const;
export const COMMENT_STATUSES = ['visible', 'pending', 'hidden', 'rejected'] as const;
export const REPORT_TARGETS = ['prompt', 'comment', 'user'] as const;
export const REPORT_STATUSES = ['open', 'resolved', 'dismissed'] as const;
export const TEMPLATE_KINDS = ['template', 'ai_video'] as const;
export const GENDERS = ['female', 'male', 'neutral'] as const;
export const PROJECT_SOURCES = ['idea', 'template', 'prompt', 'assistant'] as const;
export const VIDEO_FORMATS = ['9:16', '1:1', '4:5', '16:9'] as const;
export const PROJECT_STATUSES = ['draft', 'queued', 'rendering', 'done', 'failed'] as const;
export const ASSISTANT_ROLES = ['user', 'assistant', 'system'] as const;
export const PLAN_FORMATS = ['reels', 'post', 'carousel', 'stories'] as const;
export const PLAN_ITEM_STATUSES = ['idea', 'script', 'video_ready', 'posted'] as const;
export const PAYOUT_METHODS = ['card', 'kaspi'] as const;
export const CREATOR_STATUSES = ['pending', 'active', 'blocked'] as const;
export const EARNING_STATUSES = ['pending', 'available', 'withdrawn', 'reversed'] as const;
export const PAYOUT_STATUSES = ['requested', 'approved', 'rejected', 'paid'] as const;
export const JOB_STATUSES = ['queued', 'running', 'done', 'failed'] as const;

export type UserRole = (typeof USER_ROLES)[number];

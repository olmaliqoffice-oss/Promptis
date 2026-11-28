export interface CreatorDto {
  status: 'active' | 'blocked' | string;
  displayName: string;
  handle: string | null;
  country: string;
  payoutMethod: 'card' | 'kaspi' | null;
  payoutMasked: string | null;
  payout: { brand: string; last4: string } | null;
  refCode: string | null;
  trusted: boolean;
}

export interface CreatorConfig {
  models: { id: string; internal: boolean; types: string[] }[];
  limits: {
    TITLE_MIN: number;
    TITLE_MAX: number;
    BODY_MIN: number;
    BODY_MAX: number;
    MIN_PROOFS: number;
    MAX_PROOFS: number;
    PRICE_MIN: number;
    PRICE_MAX: number;
    FEE_MIN: number;
    FEE_MAX: number;
    PAYOUT_MIN: number;
    EARNING_HOLD_DAYS: number;
  };
  shares: { platform: number; ownLink: number };
}

export type Period = '7d' | '30d' | 'all';

export interface Earnings {
  pending: number;
  available: number;
  withdrawn: number;
  inReview: number;
  nextAvailableAt: string | null;
  period: Period;
  sales: number;
  earned: number;
  daily: { date: string; sales: number; amount: number }[];
}

export interface MyPrompt {
  id: string;
  title: string;
  status: string;
  reasons: string[];
  views: number;
  purchases: number;
  copies: number;
  ratingAvg: number;
  ratingCount: number;
}

export interface Payout {
  id: string;
  amount: number;
  method: 'card' | 'kaspi';
  payout: { brand: string; last4: string } | null;
  status: 'requested' | 'approved' | 'paid' | 'rejected' | string;
  reason: string | null;
  createdAt: string;
}

export interface PayoutsResponse {
  items: Payout[];
  hasOpen: boolean;
  available: number;
  pending: number;
  min: number;
  payout: { brand: string; last4: string } | null;
  payoutMethod: 'card' | 'kaspi' | null;
}

export type PromptKind = 'free' | 'open_paid' | 'closed_recipe';
export type PromptType = 'video' | 'image' | 'text' | 'music' | 'code' | 'business';

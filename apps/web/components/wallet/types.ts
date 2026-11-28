export type Provider = 'stars' | 'click' | 'payme' | 'test';
export type Billing = 'monthly' | 'yearly';

export interface ProviderInfo {
  id: Provider;
  enabled: boolean;
}

export interface PackageDTO {
  id: string;
  slug: string;
  name: string;
  credits: number;
  bonusCredits: number;
  priceUzs: number;
  priceStars: number;
  badge: string | null;
  approxVideos: number;
}

export interface PackagesResponse {
  items: PackageDTO[];
  providers: ProviderInfo[];
}

export interface CurrentPlan {
  slug: string;
  name: string;
  subscriptionId: string | null;
  periodEnd: string | null;
  monthlyCredits: number;
}

export interface PlanDTO {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  monthlyCredits: number;
  perks: string[];
  popular: boolean;
  free: boolean;
  monthly: { priceUzs: number; priceStars: number };
  yearly: { perMonthUzs: number; perMonthStars: number; totalUzs: number; totalStars: number };
}

export interface PlansResponse {
  items: PlanDTO[];
  current: CurrentPlan | null;
  providers: ProviderInfo[];
}

export interface WalletSummary {
  balance: { cash: number; bonus: number; reserved: number; available: number };
  plan: CurrentPlan;
}

export interface TransactionDTO {
  id: string;
  amount: number;
  pot: 'cash' | 'bonus' | null;
  kind: 'video' | 'prompt' | 'topup' | 'bonus' | 'refund' | 'assistant' | 'spend' | 'subscription' | 'referral';
  title: string;
  held: boolean;
  createdAt: string;
}

export interface TransactionsResponse {
  items: TransactionDTO[];
  nextCursor: string | null;
}

export interface PaymentDTO {
  id: string;
  provider: Provider;
  status: 'pending' | 'paid' | 'failed' | 'refunded';
  amount: number;
  currency: string;
  credits: number;
  bonusCredits: number;
  packageId: string | null;
  planId: string | null;
}

export interface CheckoutResponse {
  payment: PaymentDTO;
  invoiceLink?: string;
  payUrl?: string;
}

export interface ReferralResponse {
  code: string;
  link: string;
  bonusPerFriend: number;
  stats: { invited: number; active: number; earned: number };
  friends: { id: string; name: string | null; active: boolean; bonus: number; joinedAt: string }[];
}

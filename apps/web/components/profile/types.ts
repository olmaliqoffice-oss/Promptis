import type { Balance } from '../../lib/session';

export interface ProfileSummary {
  user: { id: string; displayName: string | null; avatarUrl: string | null; role: string; locale: string; referralCode: string };
  balance: Balance;
  stats: { videos: number; videosDone: number; promptsTotal: number; brandProfiles: number; planItemsUpcoming: number };
  creator: { status: 'active' | 'blocked' | string; salesThisMonth: number; earnedThisMonth: number; prompts: number } | null;
}

export type VideoStatus = 'draft' | 'queued' | 'rendering' | 'done' | 'failed';

export interface VideoItem {
  id: string;
  title: string;
  status: VideoStatus;
  step: number;
  coverUrl: string | null;
  outputUrl: string | null;
  durationS: number | null;
  format: string;
  createdAt: string;
}

export type NotifyCategory = 'video' | 'sales' | 'comments' | 'plan' | 'news';
export interface SettingsDto {
  locale: string;
  notifications: Record<NotifyCategory, { inApp: boolean; telegram: boolean }>;
  accounts: { provider: 'telegram' | 'google' | 'email'; connected: boolean; available: boolean }[];
}

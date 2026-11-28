'use client';

import { useState } from 'react';
import { ApiError } from '../../lib/api';
import { useApi } from '../../lib/useApi';

export const ACTIONS = ['plan30', 'hooks10', 'reels_script', 'post_text', 'carousel', 'stories', 'hashtags', 'bio', 'strategy'] as const;
export type Action = (typeof ACTIONS)[number] | 'chat';
export const FORMATS = ['reels', 'post', 'carousel', 'stories'] as const;
export type PlanFormat = (typeof FORMATS)[number];
export const PLAN_STATUSES = ['idea', 'script', 'video_ready', 'posted'] as const;
export type PlanStatus = (typeof PLAN_STATUSES)[number];

export const ACTION_ICON: Record<(typeof ACTIONS)[number], string> = {
  plan30: 'calendar_month',
  hooks10: 'bolt',
  reels_script: 'movie',
  post_text: 'edit_note',
  carousel: 'view_carousel',
  stories: 'amp_stories',
  hashtags: 'tag',
  bio: 'badge',
  strategy: 'insights',
};

export interface WizardQuestion {
  field: 'topic' | 'audience' | 'tone' | 'goal' | 'platforms' | 'postsPerWeek';
  index: number;
  total: number;
  kind: 'text' | 'single' | 'multi' | 'number';
  options: string[];
  allowCustom: boolean;
}
export interface Profile {
  id: string;
  name: string | null;
  topic: string | null;
  audience: string | null;
  goal: string | null;
  platforms: string[];
  tone: string | null;
  language: string | null;
  postsPerWeek: number | null;
}
export interface ProfileView {
  profile: Profile;
  wizard: { total: number; answered: number; complete: boolean; next: WizardQuestion | null };
}
export interface Quota {
  freePerDay: number;
  used: number;
  freeLeft: number;
  price: number;
}
export interface Card {
  type: Action;
  title: string;
  [k: string]: unknown;
}
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  action: Action;
  content: string;
  card: Card | null;
  creditsCharged?: number;
  createdAt: string;
}
export interface PlanItem {
  id: string;
  date: string;
  time: string | null;
  format: PlanFormat;
  topic: string;
  hook: string | null;
  goal: string | null;
  status: PlanStatus;
  projectId: string | null;
  projectStatus?: string | null;
}

export const errCode = (e: unknown): string | null => (e instanceof ApiError ? (e.code ?? String(e.status)) : null);

export function pad(n: number): string {
  return String(n).padStart(2, '0');
}
export function localDate(d = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
export function monthOf(date: string): string {
  return date.slice(0, 7);
}
export function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split('-').map(Number) as [number, number];
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}
/** Groups items by date, keeping API order (date, time). */
export function groupByDate<T extends { date: string }>(items: T[]): [string, T[]][] {
  const map = new Map<string, T[]>();
  for (const i of items) map.set(i.date, [...(map.get(i.date) ?? []), i]);
  return [...map.entries()];
}

/** The user's brand profiles; `active` is the selected one (first by default). */
export function useProfiles() {
  const api = useApi<{ items: ProfileView[] }>('/assistant/profiles', { auth: true });
  const [pick, setPick] = useState<string | null>(null);
  const items = api.data?.items ?? [];
  const active = items.find((p) => p.profile.id === pick) ?? items[0] ?? null;
  return { ...api, items, active, select: setPick };
}

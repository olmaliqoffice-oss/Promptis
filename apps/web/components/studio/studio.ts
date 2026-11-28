'use client';

import { useParams, useRouter } from 'next/navigation';
import { useCallback } from 'react';
import { ApiError } from '../../lib/api';
import { useLocale } from '../../lib/i18n';
import { href } from '../../lib/routes';
import { useSession } from '../../lib/session';
import { useApi } from '../../lib/useApi';

export type ProjectStatus = 'draft' | 'queued' | 'rendering' | 'done' | 'failed';
export type VideoFormat = '9:16' | '1:1' | '4:5' | '16:9';

export interface Scene {
  id: string;
  voiceover: string;
  on_screen_text: string;
  visual: string;
  image_url?: string;
  duration_s?: number;
}
export interface Script {
  hooks: string[];
  chosen_hook: number | null;
  scenes: Scene[];
}
export interface Project {
  id: string;
  title: string;
  source: 'idea' | 'template' | 'prompt' | 'assistant';
  idea: string;
  language: string;
  inputImages: string[];
  script: Script | null;
  templateId: string | null;
  voiceId: string | null;
  voiceSpeed: number;
  voiceTone: string | null;
  musicId: string | null;
  musicVolume: number;
  subtitles: { enabled: boolean; style?: string; position?: string };
  format: VideoFormat;
  durationS: number | null;
  step: number;
  status: ProjectStatus;
  progress: number;
  priceCredits: number | null;
  outputUrl: string | null;
  coverUrl: string | null;
  instaPack: { caption?: string; hashtags?: string[]; cover_text?: string; first_comment?: string } | null;
  error: string | null;
}
export interface Template {
  id: string;
  slug: string;
  name: string;
  category: string;
  kind: 'template' | 'ai_video';
  previewUrl: string | null;
  pricePer30s: number;
}
export interface Voice {
  id: string;
  name: string;
  language: string;
  gender: 'female' | 'male';
  tone: string | null;
  description: string | null;
  previewUrl: string | null;
  recommended: boolean;
}
export interface Music {
  id: string;
  name: string;
  mood: string | null;
  url: string | null;
  durationS: number;
  recommended: boolean;
}
export interface Quote {
  templateId?: string;
  durationS: number;
  price: number;
  rerenderPrice: number;
  balance: number;
  balanceAfter: number;
  canAfford: boolean;
}

/** Wizard routes by step number (1..6). */
export const STEP_ROUTES = ['idea', 'script', 'style', 'voice', 'music', 'review'] as const;

/** Where a project in a given state continues. */
export function routeFor(p: { id: string; status: ProjectStatus; step: number }): string {
  if (p.status === 'done') return `/create/${p.id}/result`;
  if (p.status === 'failed') return `/create/${p.id}/failed`;
  if (p.status === 'queued' || p.status === 'rendering') return `/create/${p.id}/progress`;
  return `/create/${p.id}/${STEP_ROUTES[Math.min(Math.max(p.step, 1), 6) - 1]}`;
}

export function sceneSeconds(s: Scene): number {
  if (s.duration_s) return s.duration_s;
  const words = s.voiceover.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(Math.round((words / 150) * 60 + 0.4), 2);
}

/** The project from the URL (`/create/[projectId]/...`) with typed patch/post helpers. */
export function useProject() {
  const { projectId } = useParams<{ projectId: string }>();
  const router = useRouter();
  const locale = useLocale();
  const { authedFetch } = useSession();
  const api = useApi<Project>(`/studio/projects/${projectId}`);
  const { mutate } = api;

  const patch = useCallback(
    async (body: Record<string, unknown>) => {
      const next = await authedFetch<Project>(`/studio/projects/${projectId}`, { method: 'PATCH', body });
      mutate(next);
      return next;
    },
    [authedFetch, projectId, mutate],
  );
  const post = useCallback(
    async <T,>(path: string, body: Record<string, unknown> = {}) => authedFetch<T>(`/studio/projects/${projectId}${path}`, { method: 'POST', body }),
    [authedFetch, projectId],
  );
  const go = useCallback((path: string, replace = false) => (replace ? router.replace(href(locale, path)) : router.push(href(locale, path))), [router, locale]);
  return { id: projectId, project: api.data, loading: api.loading, error: api.error, reload: api.reload, mutate, patch, post, go };
}

/** The AI provider is down/overloaded (API maps it to 502 AI_UNAVAILABLE): show "AI busy", not a generic error. */
export const isAiBusy = (e: unknown): boolean => e instanceof ApiError && (e.code === 'AI_UNAVAILABLE' || e.status === 502 || e.status === 503);

export const errCode = (e: unknown): string | null => (e instanceof ApiError ? (e.code ?? String(e.status)) : null);

/** Material-style spoken language option list. */
export const LANGS = ['uz', 'ru', 'en', 'kk'] as const;

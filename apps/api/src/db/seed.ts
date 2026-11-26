import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { and, count, eq } from 'drizzle-orm';
import { placeholderPng } from '../ai/mock/mock-providers';
import { makeWav } from '../ai/mock/wav';
import { StorageService } from '../storage/storage.service';
import type { Db } from './client';
import { AUTHORS, MUSIC, PACKAGES, PLANS, PROMO, PROMPTS, TEMPLATES, VOICES } from './seed-data';
import {
  authIdentities,
  creatorProfiles,
  creditPackages,
  musicTracks,
  plans,
  promoCodes,
  promptProofs,
  prompts,
  templates,
  users,
  voices,
} from './schema';

const STITCH_IMG_DIR = fileURLToPath(new URL('../../../webapp/assets/img/', import.meta.url));

/** True when no prompts exist yet (used to auto-seed on first `pnpm dev`). */
export async function isDbEmpty(db: Db): Promise<boolean> {
  const [r] = await db.select({ n: count() }).from(prompts);
  return (r?.n ?? 0) === 0;
}

/** Copies a Stitch image into storage under `seed/<file>` (idempotent); placeholder if missing. */
async function seedImage(storage: StorageService, file: string, label: string): Promise<string> {
  const key = `seed/${file.replace(/\.jpe?g$/i, '.jpg')}`;
  if (storage.exists(key)) return storage.urlFor(key);
  const src = join(STITCH_IMG_DIR, file);
  if (existsSync(src)) return (await storage.put(key, readFileSync(src))).url;
  const pngKey = key.replace(/\.jpg$/, '.png');
  if (storage.exists(pngKey)) return storage.urlFor(pngKey);
  return (await storage.put(pngKey, placeholderPng(label, '4:5').buffer)).url;
}

async function seedGenerated(storage: StorageService, key: string, make: () => Buffer): Promise<string> {
  return storage.exists(key) ? storage.urlFor(key) : (await storage.put(key, make())).url;
}

async function ensureUser(db: Db, provider: string, providerUserId: string, values: Partial<typeof users.$inferInsert>): Promise<string> {
  const [found] = await db
    .select({ id: authIdentities.userId })
    .from(authIdentities)
    .where(and(eq(authIdentities.provider, provider), eq(authIdentities.providerUserId, providerUserId)));
  if (found) return found.id;
  return db.transaction(async (tx) => {
    const [u] = await tx.insert(users).values({ locale: 'uz-Latn', ...values }).returning({ id: users.id });
    await tx.insert(authIdentities).values({ userId: u!.id, provider, providerUserId });
    return u!.id;
  });
}

export interface SeedSummary {
  authors: number;
  prompts: number;
  templates: number;
  voices: number;
  music: number;
  packages: number;
  plans: number;
}

/**
 * Idempotent demo data: safe to run any number of times (natural keys + ON CONFLICT DO NOTHING).
 * Also creates a dev-login admin: `POST /auth/dev {"name":"Admin"}` signs in as role admin.
 */
export async function runSeed(db: Db, storage: StorageService): Promise<SeedSummary> {
  // Authors (+ creator profiles)
  const authorIds = new Map<string, string>();
  for (const a of AUTHORS) {
    const avatarUrl = a.avatar ? await seedImage(storage, a.avatar, a.displayName) : null;
    const id = await ensureUser(db, 'seed', a.handle, { displayName: a.displayName, avatarUrl, role: a.role, onboardedAt: new Date(), persona: 'creator' });
    authorIds.set(a.handle, id);
    await db
      .insert(creatorProfiles)
      .values({
        userId: id,
        displayName: a.displayName,
        handle: a.handle,
        bio: a.bio,
        country: 'UZ',
        payoutMethod: 'card',
        payoutDetails: '8600 **** **** 0000',
        termsAcceptedAt: new Date(),
        status: 'active',
        trustLevel: a.handle === 'promtis' ? 3 : 2,
        refCode: a.handle.replace(/[^a-z0-9]/g, ''),
      })
      .onConflictDoNothing();
  }
  // Dev-login admin (provider `dev`, id = lowercased name "admin")
  await ensureUser(db, 'dev', 'admin', { displayName: 'Admin', role: 'admin', onboardedAt: new Date() });

  // Prompts + proofs
  let promptCount = 0;
  for (const p of PROMPTS) {
    const proofUrls: [string, 'promtis' | 'uploaded'][] = [];
    for (const [file, source] of p.proofs) proofUrls.push([await seedImage(storage, file, p.title), source]);
    const [row] = await db
      .insert(prompts)
      .values({
        slug: p.slug,
        authorId: authorIds.get(p.author)!,
        title: p.title,
        description: p.description,
        body: p.body,
        variables: p.variables ?? [],
        kind: p.kind,
        type: p.type,
        models: p.models,
        niche: p.niche,
        tags: p.tags,
        language: 'uz-Latn',
        priceCredits: p.price ?? 0,
        authorFeeCredits: p.fee ?? 0,
        status: 'published',
        aiScore: 90,
        coverUrl: proofUrls[0]![0],
        viewsCount: Math.round((p.copies + (p.sales ?? 0) + (p.uses ?? 0)) * 3.2) + 120,
        usesCount: p.uses ?? 0,
        copiesCount: p.copies,
        salesCount: p.sales ?? 0,
        ratingAvg: p.rating,
        ratingCount: p.ratingCount,
        featured: p.featured ?? false,
        publishedAt: new Date(),
      })
      .onConflictDoNothing({ target: prompts.slug })
      .returning({ id: prompts.id });
    if (!row) continue;
    promptCount++;
    await db.insert(promptProofs).values(
      proofUrls.map(([mediaUrl, source], i) => ({ promptId: row.id, mediaUrl, mediaType: 'image' as const, source, sort: i })),
    );
  }

  // Studio catalog
  for (const [i, t] of TEMPLATES.entries()) {
    const previewUrl = await seedGenerated(storage, `seed/templates/${t.slug}.png`, () => placeholderPng(t.name, '9:16', t.slug).buffer);
    await db
      .insert(templates)
      .values({ slug: t.slug, name: t.name, category: t.category, kind: t.kind, pricePer30s: t.price, previewUrl, sort: i + 1, description: t.kind === 'template' ? 'Shablon • tez' : 'AI video' })
      .onConflictDoNothing({ target: templates.slug });
  }
  const voicePreview = await seedGenerated(storage, 'seed/audio/voice-preview.wav', () => makeWav(3));
  for (const [i, v] of VOICES.entries()) {
    await db
      .insert(voices)
      .values({ provider: 'mock', providerVoiceId: v.id, name: v.name, language: v.language, gender: v.gender, tone: v.tone, description: v.description, previewUrl: voicePreview, recommended: 'recommended' in v ? v.recommended : false, sort: i + 1 })
      .onConflictDoNothing();
  }
  const musicUrl = await seedGenerated(storage, 'seed/audio/music-30s.wav', () => makeWav(30));
  for (const [i, m] of MUSIC.entries()) {
    await db
      .insert(musicTracks)
      .values({ slug: m.slug, name: m.name, mood: m.mood, url: musicUrl, durationS: 30, recommended: 'recommended' in m ? m.recommended : false, sort: i + 1 })
      .onConflictDoNothing({ target: musicTracks.slug });
  }

  // Commerce
  for (const p of PACKAGES) await db.insert(creditPackages).values({ ...p }).onConflictDoNothing({ target: creditPackages.slug });
  for (const p of PLANS) await db.insert(plans).values({ ...p, perks: [...p.perks] }).onConflictDoNothing({ target: plans.slug });
  await db.insert(promoCodes).values(PROMO).onConflictDoNothing({ target: promoCodes.code });

  return {
    authors: AUTHORS.length,
    prompts: promptCount,
    templates: TEMPLATES.length,
    voices: VOICES.length,
    music: MUSIC.length,
    packages: PACKAGES.length,
    plans: PLANS.length,
  };
}

// CLI: `pnpm --filter @promtis/api db:seed` (stop the dev server first — PGlite is single-process).
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const { loadRootEnv } = await import('../env');
  const { loadConfig } = await import('../config');
  const { createDb } = await import('./client');
  const { runMigrations } = await import('./migrate');
  loadRootEnv();
  const config = loadConfig();
  const db = createDb(config.databaseUrl);
  await runMigrations(db);
  const summary = await runSeed(db, new StorageService(config.filesDir, config.publicApiUrl));
  console.log('Seed done (new prompts this run in "prompts"):', JSON.stringify(summary));
  await (db as unknown as { $client: { end?: () => Promise<void>; close?: () => Promise<void> } }).$client.close?.();
  process.exit(0);
}

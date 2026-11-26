import { eq } from 'drizzle-orm';
import type { Db } from '../db/client';
import { users, type UserRole } from '../db/schema';

/** The user object returned by login endpoints and GET /me. */
export interface PublicUser {
  id: string;
  locale: string;
  displayName: string | null;
  avatarUrl: string | null;
  role: UserRole;
  persona: string | null;
  niches: string[];
  onboardedAt: string | null;
  referralCode: string;
}

export const publicUserColumns = {
  id: users.id,
  locale: users.locale,
  displayName: users.displayName,
  avatarUrl: users.avatarUrl,
  role: users.role,
  persona: users.persona,
  niches: users.niches,
  onboardedAt: users.onboardedAt,
  referralCode: users.referralCode,
};

type Row = Omit<PublicUser, 'onboardedAt'> & { onboardedAt: Date | null };

export function toPublicUser(r: Row): PublicUser {
  return { ...r, onboardedAt: r.onboardedAt ? r.onboardedAt.toISOString() : null };
}

export async function loadPublicUser(db: Pick<Db, 'select'>, userId: string): Promise<PublicUser | undefined> {
  const [r] = await db.select(publicUserColumns).from(users).where(eq(users.id, userId));
  return r ? toPublicUser(r) : undefined;
}

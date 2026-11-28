'use client';

import { useLocale, useT } from '../../lib/i18n';
import { formatDate } from '../../lib/format';
import { useApi } from '../../lib/useApi';
import { AppHeader, Button, EmptyState, Icon, SkeletonList, useToast } from '../ui';
import { GuestGate } from './GuestGate';
import type { ReferralResponse } from './types';

function Body() {
  const t = useT();
  const locale = useLocale();
  const toast = useToast();
  const ref = useApi<ReferralResponse>('/wallet/referral', { auth: true });
  const r = ref.data;

  if (ref.loading) return <SkeletonList className="pt-2" />;
  if (!r) return <EmptyState icon="error" title={t('common.error')} action={<Button onClick={() => void ref.reload()}>{t('common.retry')}</Button>} />;

  async function copy() {
    try {
      await navigator.clipboard.writeText(r!.link);
      toast.success(t('common.copied'));
    } catch {
      toast.error(t('common.error'));
    }
  }

  async function share() {
    const text = t('wallet.invite.shareText', { n: r!.bonusPerFriend });
    const nav = navigator as Navigator & { share?: (d: { text: string; url: string }) => Promise<void> };
    if (nav.share) {
      try {
        await nav.share({ text, url: r!.link });
        return;
      } catch {
        return; // user dismissed the share sheet
      }
    }
    window.open(`https://t.me/share/url?url=${encodeURIComponent(r!.link)}&text=${encodeURIComponent(text)}`, '_blank');
  }

  const steps = [
    ['wallet.invite.step1', 'wallet.invite.step1Sub'],
    ['wallet.invite.step2', 'wallet.invite.step2Sub'],
    ['wallet.invite.step3', 'wallet.invite.step3Sub'],
  ] as const;
  const shadow = 'shadow-[0_1px_2px_rgba(31,27,22,0.06)]';

  return (
    <div className="flex flex-col gap-6">
      <div className={`bg-surface-container-low rounded-2xl p-6 flex flex-col gap-2 ${shadow} relative overflow-hidden`}>
        <div className="absolute -right-6 -bottom-6 w-28 h-28 bg-primary-container/30 rounded-full blur-xl pointer-events-none" />
        <div className="w-12 h-12 rounded-2xl bg-primary-container flex items-center justify-center text-on-primary-fixed-variant mb-1 shadow-sm">
          <Icon name="redeem" fill className="text-[26px]" />
        </div>
        <h2 className="font-title-lg text-title-lg text-on-surface">{t('wallet.invite.hero', { n: r.bonusPerFriend })}</h2>
        <p className="font-body-default text-body-default text-on-surface-variant">{t('wallet.invite.heroSub')}</p>
      </div>

      <div className={`bg-surface-container-lowest rounded-2xl p-6 flex flex-col gap-4 ${shadow}`}>
        <div className="flex flex-col gap-1">
          <span className="font-code-label text-code-label text-on-surface-variant uppercase tracking-wider">{t('wallet.invite.yourLink')}</span>
          <div className="bg-surface-container-low rounded-xl px-4 py-3 flex items-center justify-between">
            <span className="font-code-preview text-code-preview text-on-surface truncate select-all" data-testid="invite-link">{r.link}</span>
            <Icon name="link" className="text-on-surface-variant text-[20px] shrink-0 ml-2" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button onClick={() => void copy()} icon="content_copy">
            {t('wallet.invite.copy')}
          </Button>
          <Button variant="secondary" onClick={() => void share()} icon="send">
            {t('wallet.invite.send')}
          </Button>
        </div>
      </div>

      <section className="flex flex-col gap-4" aria-label={t('wallet.invite.how')}>
        <h3 className="font-section-heading text-section-heading text-on-surface">{t('wallet.invite.how')}</h3>
        <ol className="grid grid-cols-1 gap-2">
          {steps.map(([title, sub], i) => (
            <li key={title} className={`bg-surface-container-lowest rounded-2xl p-4 flex items-center gap-4 ${shadow}`}>
              <div className="w-10 h-10 rounded-xl bg-tertiary-fixed flex items-center justify-center text-on-tertiary-fixed font-title-md shrink-0">{i + 1}</div>
              <div className="flex flex-col">
                <span className="font-body-medium text-body-medium text-on-surface">{t(title)}</span>
                <span className="font-small text-small text-on-surface-variant">{t(sub)}</span>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <div className={`bg-surface-container-lowest rounded-2xl p-6 flex items-center justify-around text-center ${shadow}`}>
        <Stat value={r.stats.invited} label={t('wallet.invite.statInvited')} />
        <div className="w-px h-8 bg-surface-variant" />
        <Stat value={r.stats.active} label={t('wallet.invite.statActive')} />
        <div className="w-px h-8 bg-surface-variant" />
        <Stat value={r.stats.earned} label={t('wallet.invite.statEarned')} dot />
      </div>

      <section className="flex flex-col gap-4 pb-6" aria-label={t('wallet.invite.friends')}>
        <div className="flex items-center justify-between">
          <h3 className="font-section-heading text-section-heading text-on-surface">{t('wallet.invite.friends')}</h3>
          {r.friends.length > 0 && <span className="font-small text-small text-on-surface-variant">{t('wallet.invite.total', { n: r.stats.invited })}</span>}
        </div>
        {r.friends.length === 0 ? (
          <EmptyState icon="group_add" title={t('wallet.invite.empty')} description={t('wallet.invite.emptyHint')} />
        ) : (
          <ul className="flex flex-col gap-1">
            {r.friends.map((f) => {
              const name = f.name || t('wallet.invite.friend');
              return (
                <li key={f.id} className={`bg-surface-container-lowest rounded-2xl p-4 flex items-center justify-between ${shadow}`}>
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-11 h-11 rounded-full bg-secondary-container flex items-center justify-center font-title-md text-on-secondary-container shrink-0">{name.charAt(0).toUpperCase()}</div>
                    <div className="flex flex-col min-w-0">
                      <span className="font-body-medium text-body-medium text-on-surface truncate">{name}</span>
                      <span className="font-caption text-caption text-on-surface-variant">{formatDate(locale, f.joinedAt, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    </div>
                  </div>
                  {f.active ? (
                    <span className="px-3 py-1 rounded-full bg-mint-tint text-mint font-small-bold text-small shrink-0">{t('wallet.invite.active', { n: f.bonus })}</span>
                  ) : (
                    <span className="px-3 py-1 rounded-full bg-surface-container text-on-surface-variant font-small text-small shrink-0">{t('wallet.invite.pending')}</span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({ value, label, dot }: { value: number; label: string; dot?: boolean }) {
  return (
    <div className="flex flex-col items-center">
      <div className="flex items-center gap-1">
        {dot && <span className="w-2 h-2 rounded-full bg-primary-container inline-block" />}
        <span className="font-title-lg text-title-lg text-on-surface">{value}</span>
      </div>
      <span className="font-caption text-caption text-on-surface-variant uppercase tracking-wider">{label}</span>
    </div>
  );
}

/** /profile/invite — Do'stlarni taklif qilish: link, steps, stats, invited friends. */
export function InviteScreen() {
  const t = useT();
  return (
    <>
      <AppHeader variant="page" title={t('wallet.invite.title')} backHref="/profile" />
      <div className="flex flex-col w-full px-5 py-4">
        <GuestGate>
          <Body />
        </GuestGate>
      </div>
    </>
  );
}

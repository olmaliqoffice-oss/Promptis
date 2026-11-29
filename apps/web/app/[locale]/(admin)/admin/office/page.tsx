'use client';

import Link from 'next/link';
import { useLocale } from '../../../../../lib/i18n';
import { href } from '../../../../../lib/routes';

/** Full-screen live 3D office (static page in /office, polls the admin API with the session token). */
export default function OfficePage() {
  const locale = useLocale();
  return (
    <div className="fixed inset-0 z-[60] bg-[#0e1117]">
      <iframe src="/office/index.html" title="Promtis HQ — 3D ofis" className="h-full w-full border-0" allow="fullscreen" />
      <Link
        href={href(locale, '/admin')}
        className="absolute bottom-3 right-3 rounded-xl border border-white/20 bg-[#151a23]/90 px-4 py-2 text-sm font-semibold text-white shadow-lg hover:bg-[#1c2330]"
      >
        📊 Dashboard
      </Link>
    </div>
  );
}

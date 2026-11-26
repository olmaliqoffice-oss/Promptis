import type { ReactNode } from 'react';

/** Inner pages and flows: no TabBar. Pages render their own AppHeader (page / wizard / none). */
export default function FlowLayout({ children }: { children: ReactNode }) {
  return <main className="flex-1 w-full pb-safe">{children}</main>;
}

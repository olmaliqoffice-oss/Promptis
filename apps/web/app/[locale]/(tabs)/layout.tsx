import type { ReactNode } from 'react';
import { TabBar } from '../../../components/ui/TabBar';

/** Tab roots (/, /prompts, /create, /assistant, /profile): page content + the one bottom TabBar. */
export default function TabsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <main className="flex-1 w-full pb-28">{children}</main>
      <TabBar />
    </>
  );
}

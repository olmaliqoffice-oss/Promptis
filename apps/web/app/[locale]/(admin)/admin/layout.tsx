import type { ReactNode } from 'react';
import { AdminShell } from '../../../../components/admin/AdminShell';

/** Admin area: desktop-first sidebar layout, no TabBar. */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}

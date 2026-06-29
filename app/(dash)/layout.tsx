import { redirect } from 'next/navigation';
import { getSession } from '@/server/auth/session';
import { permissionsFor } from '@/server/rbac/permissions';
import { Sidebar } from '@/components/Sidebar';
import { Topbar } from '@/components/Topbar';

export default async function DashLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect('/login');

  const allowed = permissionsFor(session.role);

  return (
    <div className="flex min-h-screen">
      <Sidebar allowed={allowed} role={session.role} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar email={session.email} />
        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  );
}

import { requirePermission } from '@/server/rbac/guard';
import { adminDb } from '@/server/firebase-admin';
import { UsersTable, type UserRow } from '@/components/users/UsersTable';

export const dynamic = 'force-dynamic';

async function fetchUsers(search?: string): Promise<UserRow[]> {
  const col = adminDb().collection('users');
  let snap;
  if (search && search.includes('@')) {
    snap = await col.where('email', '==', search.trim()).limit(25).get();
  } else {
    snap = await col.orderBy('createdAt', 'desc').limit(50).get();
  }
  return snap.docs.map((d) => {
    const u = d.data();
    const ts = (v: unknown) =>
      v && typeof (v as { toMillis?: () => number }).toMillis === 'function'
        ? (v as { toMillis: () => number }).toMillis()
        : null;
    return {
      uid: d.id,
      email: (u.email as string) ?? null,
      plan: (u.plan as string) ?? 'free',
      status: (u.status as string) ?? 'active',
      country: (u.country as string) ?? null,
      createdAt: ts(u.createdAt),
      lastSeen: ts(u.lastSeen),
    };
  });
}

export default async function UsersPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  await requirePermission('users.view');
  const rows = await fetchUsers(searchParams.q);

  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold">User Management</h1>
      <p className="mb-6 text-sm text-neutral-500">
        {rows.length} users {searchParams.q ? `matching "${searchParams.q}"` : '(latest 50)'}
      </p>
      <UsersTable rows={rows} initialQuery={searchParams.q ?? ''} />
    </div>
  );
}

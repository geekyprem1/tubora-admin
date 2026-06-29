import Link from 'next/link';
import { requirePermission } from '@/server/rbac/guard';
import { permissionsFor } from '@/server/rbac/permissions';
import { adminDb } from '@/server/firebase-admin';
import { UserActions } from '@/components/users/UserActions';

export const dynamic = 'force-dynamic';

export default async function UserDetailPage({ params }: { params: { uid: string } }) {
  const session = await requirePermission('users.view');
  const uid = params.uid;

  const snap = await adminDb().collection('users').doc(uid).get();
  const u = snap.data();
  const dateKey = new Date().toISOString().slice(0, 10);
  const usageSnap = await adminDb().collection('users').doc(uid)
    .collection('usage').doc(dateKey).get();
  const usage = usageSnap.exists ? usageSnap.data()! : {};

  const allowed = permissionsFor(session.role);

  if (!u) {
    return (
      <div>
        <Link href="/users" className="text-sm text-brand">← Users</Link>
        <p className="mt-6 text-neutral-500">User not found (may have been deleted).</p>
      </div>
    );
  }

  const Row = ({ k, v }: { k: string; v: string }) => (
    <div className="flex justify-between border-b border-neutral-100 py-2 text-sm">
      <span className="text-neutral-500">{k}</span>
      <span className="font-medium text-neutral-800">{v}</span>
    </div>
  );

  return (
    <div className="max-w-3xl">
      <Link href="/users" className="text-sm text-brand">← Users</Link>
      <h1 className="mt-2 mb-6 text-2xl font-bold">
        {(u.email as string) ?? `Guest · ${uid.slice(0, 8)}`}
      </h1>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <h2 className="mb-3 font-semibold">Profile</h2>
          <Row k="UID" v={uid} />
          <Row k="Email" v={(u.email as string) ?? '—'} />
          <Row k="Plan" v={(u.plan as string) ?? 'free'} />
          <Row k="Status" v={(u.status as string) ?? 'active'} />
          <Row k="Anonymous" v={u.isAnonymous ? 'Yes' : 'No'} />
          <Row k="Country" v={(u.country as string) ?? '—'} />
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <h2 className="mb-3 font-semibold">Usage today ({dateKey})</h2>
          {Object.keys(usage).length === 0 ? (
            <p className="text-sm text-neutral-400">No usage today.</p>
          ) : (
            Object.entries(usage).map(([k, v]) => (
              <Row key={k} k={k} v={String(v)} />
            ))
          )}
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-neutral-200 bg-white p-5">
        <h2 className="mb-3 font-semibold">Actions</h2>
        <UserActions
          uid={uid}
          plan={(u.plan as string) ?? 'free'}
          status={(u.status as string) ?? 'active'}
          allowed={allowed}
        />
      </div>
    </div>
  );
}

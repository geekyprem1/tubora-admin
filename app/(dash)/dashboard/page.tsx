import { requirePermission } from '@/server/rbac/guard';

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5">
      <div className="text-sm text-neutral-500">{label}</div>
      <div className="mt-1 text-2xl font-bold text-neutral-900">{value}</div>
    </div>
  );
}

export default async function DashboardPage() {
  // Gate: requires dashboard.view (also confirms a valid session).
  const session = await requirePermission('dashboard.view');

  // NOTE: values are placeholders. Phase 2 wires these to aggregates/daily.
  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold">Dashboard</h1>
      <p className="mb-6 text-sm text-neutral-500">
        Signed in as {session.email} · {session.role.replace('_', ' ')}
      </p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="DAU" value="—" />
        <Kpi label="MAU" value="—" />
        <Kpi label="Pro users" value="—" />
        <Kpi label="MRR" value="—" />
        <Kpi label="AI cost today" value="—" />
        <Kpi label="Failures today" value="—" />
        <Kpi label="New signups" value="—" />
        <Kpi label="Requests today" value="—" />
      </div>

      <p className="mt-6 text-sm text-neutral-400">
        Phase 2 connects these cards to <code>aggregates/daily</code> via the scheduled
        aggregation function.
      </p>
    </div>
  );
}

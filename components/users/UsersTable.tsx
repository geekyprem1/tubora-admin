'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export interface UserRow {
  uid: string;
  email: string | null;
  plan: string;
  status: string;
  country: string | null;
  createdAt: number | null;
  lastSeen: number | null;
}

function fmt(ms: number | null) {
  return ms ? new Date(ms).toLocaleDateString() : '—';
}

function Badge({ text, tone }: { text: string; tone: 'green' | 'red' | 'amber' | 'gray' | 'brand' }) {
  const map = {
    green: 'bg-green-100 text-green-700',
    red: 'bg-red-100 text-red-700',
    amber: 'bg-amber-100 text-amber-700',
    gray: 'bg-neutral-100 text-neutral-600',
    brand: 'bg-brand-soft text-brand-dark',
  } as const;
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${map[tone]}`}>{text}</span>;
}

export function UsersTable({ rows, initialQuery }: { rows: UserRow[]; initialQuery: string }) {
  const router = useRouter();
  const [q, setQ] = useState(initialQuery);

  function search(e: React.FormEvent) {
    e.preventDefault();
    router.push(q.trim() ? `/users?q=${encodeURIComponent(q.trim())}` : '/users');
  }

  return (
    <div>
      <form onSubmit={search} className="mb-4 flex gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by email…"
          className="w-72 rounded-xl border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-brand"
        />
        <button className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white">Search</button>
      </form>

      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
        <table className="w-full text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50 text-left text-neutral-500">
            <tr>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Plan</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Country</th>
              <th className="px-4 py-3 font-medium">Joined</th>
              <th className="px-4 py-3 font-medium">Last seen</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-neutral-400">No users found.</td></tr>
            )}
            {rows.map((u) => (
              <tr
                key={u.uid}
                onClick={() => router.push(`/users/${u.uid}`)}
                className="cursor-pointer border-b border-neutral-100 hover:bg-neutral-50"
              >
                <td className="px-4 py-3">
                  <Link href={`/users/${u.uid}`} className="font-medium text-neutral-800 hover:underline">
                    {u.email ?? <span className="text-neutral-400">guest · {u.uid.slice(0, 8)}</span>}
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <Badge text={u.plan} tone={u.plan === 'free' ? 'gray' : 'brand'} />
                </td>
                <td className="px-4 py-3">
                  <Badge
                    text={u.status}
                    tone={u.status === 'banned' ? 'red' : u.status === 'suspended' ? 'amber' : 'green'}
                  />
                </td>
                <td className="px-4 py-3 text-neutral-600">{u.country ?? '—'}</td>
                <td className="px-4 py-3 text-neutral-600">{fmt(u.createdAt)}</td>
                <td className="px-4 py-3 text-neutral-600">{fmt(u.lastSeen)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

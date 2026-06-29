'use client';
import { useRouter } from 'next/navigation';

export function Topbar({ email }: { email: string }) {
  const router = useRouter();
  async function logout() {
    await fetch('/api/session', { method: 'DELETE' });
    router.replace('/login');
  }
  return (
    <header className="flex h-14 items-center justify-between border-b border-neutral-200 bg-white px-5">
      <div className="text-sm text-neutral-400">raja.tubora.online</div>
      <div className="flex items-center gap-3">
        <span className="text-sm text-neutral-600">{email}</span>
        <button
          onClick={logout}
          className="rounded-lg border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-50"
        >
          Sign out
        </button>
      </div>
    </header>
  );
}

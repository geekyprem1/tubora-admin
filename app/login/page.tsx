'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { getClientAuth } from '@/lib/firebase-client';

export const dynamic = 'force-dynamic';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const auth = getClientAuth();
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const idToken = await cred.user.getIdToken();
      const res = await fetch('/api/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      });
      if (!res.ok) {
        const { error } = await res.json().catch(() => ({ error: 'login_failed' }));
        throw new Error(error === 'NOT_ADMIN' ? 'This account is not an admin.' : 'Login failed.');
      }
      // Sign out the client SDK; the httpOnly session cookie is the source of truth.
      await auth.signOut();
      router.replace('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen grid place-items-center px-4">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm"
      >
        <div className="mb-6">
          <div className="text-2xl font-bold">
            <span className="text-brand">TU</span>BORA
          </div>
          <div className="text-sm text-neutral-500">Admin console</div>
        </div>

        <label className="block text-sm font-medium text-neutral-700">Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="mt-1 mb-4 w-full rounded-xl border border-neutral-300 px-3 py-2.5 outline-none focus:border-brand"
          placeholder="admin@tubora.ai"
        />

        <label className="block text-sm font-medium text-neutral-700">Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="mt-1 mb-5 w-full rounded-xl border border-neutral-300 px-3 py-2.5 outline-none focus:border-brand"
          placeholder="••••••••"
        />

        {error && <p className="mb-4 text-sm text-brand">{error}</p>}

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-xl bg-brand py-3 font-semibold text-white disabled:opacity-60"
        >
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
        <p className="mt-4 text-center text-xs text-neutral-400">
          Authorized administrators only. All actions are audited.
        </p>
      </form>
    </main>
  );
}

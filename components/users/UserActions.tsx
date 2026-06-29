'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import type { Permission } from '@/types';
import {
  setPlan, grantLifetime, setBanned, deleteUser,
  resetQuota, forceLogout, passwordResetLink, type ActionResult,
} from '@/server/actions/users';

function Btn({
  label, onClick, tone = 'default', disabled,
}: {
  label: string; onClick: () => void; tone?: 'default' | 'danger'; disabled?: boolean;
}) {
  const cls = tone === 'danger'
    ? 'border-red-300 text-red-600 hover:bg-red-50'
    : 'border-neutral-300 text-neutral-700 hover:bg-neutral-50';
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`rounded-xl border px-3 py-2 text-sm font-medium disabled:opacity-50 ${cls}`}
    >
      {label}
    </button>
  );
}

export function UserActions({
  uid, plan, status, allowed,
}: {
  uid: string; plan: string; status: string; allowed: Permission[];
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);
  const has = (p: Permission) => allowed.includes(p);

  function run(fn: () => Promise<ActionResult>, confirmText?: string) {
    if (confirmText && !window.confirm(confirmText)) return;
    setMsg(null);
    start(async () => {
      const res = await fn();
      if (res.ok) {
        setMsg('Done.');
        if (res.data && (res.data as { link?: string }).link) {
          setMsg(`Reset link: ${(res.data as { link: string }).link}`);
        }
        router.refresh();
      } else {
        setMsg(`Error: ${res.error}`);
      }
    });
  }

  const banned = status === 'banned';

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {has('plan.change') && plan !== 'pro' && (
          <Btn label="Set Pro" onClick={() => run(() => setPlan(uid, 'pro'))} disabled={pending} />
        )}
        {has('plan.change') && plan !== 'free' && (
          <Btn label="Set Free" onClick={() => run(() => setPlan(uid, 'free'))} disabled={pending} />
        )}
        {has('plan.grantLifetime') && plan !== 'lifetime' && (
          <Btn label="Grant Lifetime" onClick={() => run(() => grantLifetime(uid))} disabled={pending} />
        )}
        {has('users.resetQuota') && (
          <Btn label="Reset Quota" onClick={() => run(() => resetQuota(uid))} disabled={pending} />
        )}
        {has('users.forceLogout') && (
          <Btn label="Force Logout" onClick={() => run(() => forceLogout(uid))} disabled={pending} />
        )}
        {has('users.resetPassword') && (
          <Btn label="Password Reset Link" onClick={() => run(() => passwordResetLink(uid))} disabled={pending} />
        )}
        {has('users.ban') && (
          <Btn
            label={banned ? 'Unban' : 'Ban'}
            tone="danger"
            onClick={() => run(() => setBanned(uid, !banned), banned ? undefined : 'Ban this user?')}
            disabled={pending}
          />
        )}
        {has('users.delete') && (
          <Btn
            label="Delete"
            tone="danger"
            onClick={() => run(() => deleteUser(uid), 'Permanently delete this user? This cannot be undone.')}
            disabled={pending}
          />
        )}
      </div>
      {pending && <p className="mt-3 text-sm text-neutral-400">Working…</p>}
      {msg && <p className="mt-3 break-all text-sm text-neutral-700">{msg}</p>}
    </div>
  );
}

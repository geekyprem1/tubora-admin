import { NextResponse } from 'next/server';
import { createSession, clearSession } from '@/server/auth/session';

/** POST { idToken } → mint session cookie (admins only). */
export async function POST(req: Request) {
  try {
    const { idToken } = await req.json();
    if (!idToken) return NextResponse.json({ error: 'missing token' }, { status: 400 });
    const session = await createSession(idToken);
    return NextResponse.json({ ok: true, role: session.role });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'error';
    const status = msg === 'NOT_ADMIN' || msg === 'ADMIN_DISABLED' ? 403 : 401;
    return NextResponse.json({ error: msg }, { status });
  }
}

/** DELETE → logout. */
export async function DELETE() {
  clearSession();
  return NextResponse.json({ ok: true });
}

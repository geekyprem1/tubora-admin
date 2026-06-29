import 'server-only';
import { cookies, headers } from 'next/headers';
import { adminAuth, adminDb } from '@/server/firebase-admin';
import type { AdminSession, Role } from '@/types';

const COOKIE = '__session';
const TTL_MS = Number(process.env.SESSION_TTL_MS ?? 8 * 60 * 60 * 1000);

/** Mints a session cookie after verifying the ID token belongs to an admin. */
export async function createSession(idToken: string): Promise<AdminSession> {
  const decoded = await adminAuth().verifyIdToken(idToken, true);
  if (decoded.admin !== true || !decoded.role) {
    throw new Error('NOT_ADMIN');
  }

  // Cross-check the roster doc (defence in depth vs. stale claims).
  const snap = await adminDb().collection('admins').doc(decoded.uid).get();
  const data = snap.data();
  if (!snap.exists || data?.disabled === true) throw new Error('ADMIN_DISABLED');

  const cookie = await adminAuth().createSessionCookie(idToken, { expiresIn: TTL_MS });
  cookies().set(COOKIE, cookie, {
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
    path: '/',
    maxAge: TTL_MS / 1000,
  });

  return {
    uid: decoded.uid,
    email: decoded.email ?? '',
    role: decoded.role as Role,
    disabled: false,
    sessionEpoch: data?.sessionEpoch ?? 0,
  };
}

/** Resolves the current admin from the session cookie, or null. */
export async function getSession(): Promise<AdminSession | null> {
  const cookie = cookies().get(COOKIE)?.value;
  if (!cookie) return null;
  try {
    const decoded = await adminAuth().verifySessionCookie(cookie, true);
    if (decoded.admin !== true) return null;

    const snap = await adminDb().collection('admins').doc(decoded.uid).get();
    const data = snap.data();
    if (!snap.exists || data?.disabled === true) return null;
    // Force-logout: reject cookies minted before sessionEpoch.
    if ((decoded.iat ?? 0) * 1000 < (data?.sessionEpoch ?? 0)) return null;

    return {
      uid: decoded.uid,
      email: decoded.email ?? '',
      role: decoded.role as Role,
      disabled: false,
      sessionEpoch: data?.sessionEpoch ?? 0,
    };
  } catch {
    return null;
  }
}

/** Use at the top of every privileged server action. Throws if unauthorized. */
export async function requireSession(): Promise<AdminSession> {
  const s = await getSession();
  if (!s) throw new Error('UNAUTHENTICATED');
  return s;
}

export function clearSession() {
  cookies().delete(COOKIE);
}

/** Best-effort client context for audit records. */
export function requestContext() {
  const h = headers();
  return {
    ip: h.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown',
    userAgent: h.get('user-agent') ?? 'unknown',
  };
}

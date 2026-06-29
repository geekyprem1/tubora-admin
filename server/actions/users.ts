'use server';
import { revalidatePath } from 'next/cache';
import { adminAuth, adminDb } from '@/server/firebase-admin';
import { requirePermission } from '@/server/rbac/guard';
import { audit } from '@/server/audit/log';

type Plan = 'free' | 'pro' | 'lifetime';
type Status = 'active' | 'suspended' | 'banned';

export interface ActionResult {
  ok: boolean;
  error?: string;
  data?: unknown;
}

function fail(e: unknown): ActionResult {
  const msg = e instanceof Error ? e.message : 'error';
  return { ok: false, error: msg };
}

async function userBefore(uid: string) {
  const snap = await adminDb().collection('users').doc(uid).get();
  return snap.exists ? snap.data() : null;
}

/** Set a user's plan (server is the source of truth for entitlement). */
export async function setPlan(uid: string, plan: Plan): Promise<ActionResult> {
  try {
    const session = await requirePermission('plan.change', { type: 'user', id: uid });
    const before = await userBefore(uid);
    await adminDb().collection('users').doc(uid).set({ plan }, { merge: true });
    await audit(session, {
      action: 'user.setPlan', targetType: 'user', targetId: uid,
      before: { plan: before?.plan ?? null }, after: { plan },
    });
    revalidatePath(`/users/${uid}`);
    return { ok: true };
  } catch (e) { return fail(e); }
}

/** Grant lifetime access. */
export async function grantLifetime(uid: string): Promise<ActionResult> {
  try {
    const session = await requirePermission('plan.grantLifetime', { type: 'user', id: uid });
    const before = await userBefore(uid);
    await adminDb().collection('users').doc(uid).set(
      { plan: 'lifetime', lifetime: true }, { merge: true });
    await audit(session, {
      action: 'user.grantLifetime', targetType: 'user', targetId: uid,
      before: { plan: before?.plan ?? null }, after: { plan: 'lifetime' },
    });
    revalidatePath(`/users/${uid}`);
    return { ok: true };
  } catch (e) { return fail(e); }
}

/** Ban (status + disable Auth) or unban. */
export async function setBanned(uid: string, banned: boolean): Promise<ActionResult> {
  try {
    const session = await requirePermission('users.ban', { type: 'user', id: uid });
    const before = await userBefore(uid);
    const status: Status = banned ? 'banned' : 'active';
    await adminDb().collection('users').doc(uid).set({ status }, { merge: true });
    await adminAuth().updateUser(uid, { disabled: banned }).catch(() => {});
    if (banned) await adminAuth().revokeRefreshTokens(uid).catch(() => {});
    await audit(session, {
      action: banned ? 'user.ban' : 'user.unban', targetType: 'user', targetId: uid,
      before: { status: before?.status ?? 'active' }, after: { status },
    });
    revalidatePath(`/users/${uid}`);
    return { ok: true };
  } catch (e) { return fail(e); }
}

/** Permanently delete the user (Auth + Firestore doc). GDPR. */
export async function deleteUser(uid: string): Promise<ActionResult> {
  try {
    const session = await requirePermission('users.delete', { type: 'user', id: uid });
    const before = await userBefore(uid);
    await adminAuth().deleteUser(uid).catch(() => {});
    await adminDb().collection('users').doc(uid).delete().catch(() => {});
    await audit(session, {
      action: 'user.delete', targetType: 'user', targetId: uid,
      before, after: null,
    });
    revalidatePath('/users');
    return { ok: true };
  } catch (e) { return fail(e); }
}

/** Reset today's usage counters. */
export async function resetQuota(uid: string): Promise<ActionResult> {
  try {
    const session = await requirePermission('users.resetQuota', { type: 'user', id: uid });
    const dateKey = new Date().toISOString().slice(0, 10);
    await adminDb().collection('users').doc(uid)
      .collection('usage').doc(dateKey).delete().catch(() => {});
    await audit(session, {
      action: 'user.resetQuota', targetType: 'user', targetId: uid,
      after: { dateKey },
    });
    revalidatePath(`/users/${uid}`);
    return { ok: true };
  } catch (e) { return fail(e); }
}

/** Force logout: revoke all refresh tokens. */
export async function forceLogout(uid: string): Promise<ActionResult> {
  try {
    const session = await requirePermission('users.forceLogout', { type: 'user', id: uid });
    await adminAuth().revokeRefreshTokens(uid);
    await audit(session, { action: 'user.forceLogout', targetType: 'user', targetId: uid });
    return { ok: true };
  } catch (e) { return fail(e); }
}

/** Generate a password reset link (return it to the admin to share). */
export async function passwordResetLink(uid: string): Promise<ActionResult> {
  try {
    const session = await requirePermission('users.resetPassword', { type: 'user', id: uid });
    const user = await adminAuth().getUser(uid);
    if (!user.email) return { ok: false, error: 'User has no email.' };
    const link = await adminAuth().generatePasswordResetLink(user.email);
    await audit(session, { action: 'user.passwordResetLink', targetType: 'user', targetId: uid });
    return { ok: true, data: { link } };
  } catch (e) { return fail(e); }
}

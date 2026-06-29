import 'server-only';
import { requireSession } from '@/server/auth/session';
import { can } from '@/server/rbac/permissions';
import { audit } from '@/server/audit/log';
import type { AdminSession, Permission } from '@/types';

/**
 * Gate for every privileged server action.
 * - Resolves the admin session (throws UNAUTHENTICATED if none).
 * - Checks the permission; on failure writes a "denied" audit record and throws.
 * Returns the verified session for use in the action.
 */
export async function requirePermission(
  permission: Permission,
  target?: { type: string; id: string },
): Promise<AdminSession> {
  const session = await requireSession();
  if (!can(session.role, permission)) {
    await audit(session, {
      action: `denied:${permission}`,
      targetType: target?.type ?? 'n/a',
      targetId: target?.id ?? 'n/a',
      outcome: 'denied',
    });
    throw new Error('FORBIDDEN');
  }
  return session;
}

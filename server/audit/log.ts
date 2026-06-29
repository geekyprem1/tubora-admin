import 'server-only';
import { FieldValue } from 'firebase-admin/firestore';
import { adminDb } from '@/server/firebase-admin';
import { requestContext } from '@/server/auth/session';
import type { AdminSession } from '@/types';

interface AuditInput {
  action: string;            // e.g. "user.ban"
  targetType: string;        // e.g. "user"
  targetId: string;
  before?: unknown;
  after?: unknown;
  outcome?: 'success' | 'denied' | 'error';
}

/**
 * Writes an immutable audit record. Call inside every privileged action,
 * including denied attempts. Never throws to the caller's critical path.
 */
export async function audit(admin: AdminSession, input: AuditInput): Promise<void> {
  const { ip, userAgent } = requestContext();
  try {
    await adminDb().collection('adminLogs').add({
      adminUid: admin.uid,
      adminEmail: admin.email,
      adminRole: admin.role,
      action: input.action,
      targetType: input.targetType,
      targetId: input.targetId,
      before: input.before ?? null,
      after: input.after ?? null,
      outcome: input.outcome ?? 'success',
      ip,
      userAgent,
      timestamp: FieldValue.serverTimestamp(),
    });
  } catch (e) {
    // Audit must not be silently lost: surface to server logs for alerting.
    console.error('AUDIT_WRITE_FAILED', input.action, input.targetId, e);
    throw new Error('AUDIT_WRITE_FAILED');
  }
}

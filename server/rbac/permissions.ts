import 'server-only';
import type { Permission, Role } from '@/types';

/**
 * The single source of truth for role → permissions.
 * Enforced server-side before every privileged mutation.
 */
const MATRIX: Record<Role, Permission[]> = {
  super_admin: [
    'dashboard.view', 'users.view', 'users.ban', 'users.delete',
    'users.forceLogout', 'users.resetQuota', 'users.resetPassword',
    'plan.change', 'plan.grantLifetime', 'billing.refund',
    'coupons.manage', 'flags.manage', 'notifications.send',
    'reports.moderate', 'support.handle', 'admins.manage',
    'settings.manage', 'audit.view',
  ],
  admin: [
    'dashboard.view', 'users.view', 'users.ban', 'users.delete',
    'users.forceLogout', 'users.resetQuota', 'users.resetPassword',
    'plan.change', 'plan.grantLifetime',
    'coupons.manage', 'flags.manage', 'notifications.send',
    'reports.moderate', 'support.handle', 'audit.view',
  ],
  moderator: [
    'dashboard.view', 'users.view', 'users.ban',
    'users.forceLogout', 'users.resetQuota', 'users.resetPassword',
    'reports.moderate', 'support.handle',
  ],
  support: [
    'dashboard.view', 'users.view',
    'users.forceLogout', 'users.resetQuota', 'users.resetPassword',
    'support.handle',
  ],
};

export function permissionsFor(role: Role): Permission[] {
  return MATRIX[role] ?? [];
}

export function can(role: Role, permission: Permission): boolean {
  return permissionsFor(role).includes(permission);
}

export type Role = 'super_admin' | 'admin' | 'moderator' | 'support';

export const ROLES: Role[] = ['super_admin', 'admin', 'moderator', 'support'];

/** Custom claims carried on an admin's Firebase ID token. */
export interface AdminClaims {
  admin: true;
  role: Role;
  v: number; // claims version (bump to invalidate cached tokens)
}

/** Resolved admin identity for a request. */
export interface AdminSession {
  uid: string;
  email: string;
  role: Role;
  disabled: boolean;
  sessionEpoch: number;
}

/** Every privileged capability the RBAC layer can gate. */
export type Permission =
  | 'dashboard.view'
  | 'users.view'
  | 'users.ban'
  | 'users.delete'
  | 'users.forceLogout'
  | 'users.resetQuota'
  | 'users.resetPassword'
  | 'plan.change'
  | 'plan.grantLifetime'
  | 'billing.refund'
  | 'coupons.manage'
  | 'flags.manage'
  | 'notifications.send'
  | 'reports.moderate'
  | 'support.handle'
  | 'admins.manage'
  | 'settings.manage'
  | 'audit.view';

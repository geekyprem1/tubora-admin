'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Permission, Role } from '@/types';

interface NavItem {
  href: string;
  label: string;
  permission: Permission;
}

const NAV: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', permission: 'dashboard.view' },
  { href: '/users', label: 'User Management', permission: 'users.view' },
  { href: '/subscriptions', label: 'Subscriptions', permission: 'plan.change' },
  { href: '/revenue', label: 'Revenue', permission: 'billing.refund' },
  { href: '/analytics', label: 'Analytics', permission: 'dashboard.view' },
  { href: '/ai-usage', label: 'AI Usage', permission: 'dashboard.view' },
  { href: '/api-cost', label: 'API Cost', permission: 'dashboard.view' },
  { href: '/feature-flags', label: 'Feature Flags', permission: 'flags.manage' },
  { href: '/notifications', label: 'Notifications', permission: 'notifications.send' },
  { href: '/reports', label: 'Reports', permission: 'reports.moderate' },
  { href: '/coupons', label: 'Coupons', permission: 'coupons.manage' },
  { href: '/support', label: 'Support', permission: 'support.handle' },
  { href: '/audit-logs', label: 'Audit Logs', permission: 'audit.view' },
  { href: '/settings', label: 'Settings', permission: 'settings.manage' },
];

export function Sidebar({ allowed, role }: { allowed: Permission[]; role: Role }) {
  const pathname = usePathname();
  const items = NAV.filter((n) => allowed.includes(n.permission));

  return (
    <aside className="hidden w-60 shrink-0 border-r border-neutral-200 bg-white md:block">
      <div className="p-5 text-xl font-bold">
        <span className="text-brand">TU</span>BORA
        <span className="ml-2 rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-semibold uppercase text-brand-dark">
          {role.replace('_', ' ')}
        </span>
      </div>
      <nav className="px-2">
        {items.map((n) => {
          const active = pathname === n.href || pathname.startsWith(n.href + '/');
          return (
            <Link
              key={n.href}
              href={n.href}
              className={`mb-0.5 block rounded-lg px-3 py-2 text-sm ${
                active
                  ? 'bg-brand-soft font-semibold text-brand-dark'
                  : 'text-neutral-600 hover:bg-neutral-100'
              }`}
            >
              {n.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

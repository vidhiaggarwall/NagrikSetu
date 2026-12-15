import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FilePlus2,
  ClipboardList,
  MapPin,
  UserCircle,
  ShieldAlert,
  BarChart3,
  Users,
  Building2,
  LogOut,
  Bell,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { ThemeToggle } from '../common';

export type SidebarRole = 'citizen' | 'admin';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const citizenNav: NavItem[] = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/report', label: 'Report Issue', icon: FilePlus2 },
  { to: '/complaints', label: 'My Complaints', icon: ClipboardList },
  { to: '/map', label: 'City Map', icon: MapPin },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/profile', label: 'Profile', icon: UserCircle },
];

const adminNav: NavItem[] = [
  { to: '/admin', label: 'Command Centre', icon: ShieldAlert },
  { to: '/admin/complaints', label: 'Complaints', icon: ClipboardList },
  { to: '/admin/departments', label: 'Departments', icon: Building2 },
  { to: '/admin/map', label: 'City Map', icon: MapPin },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/users', label: 'Citizens', icon: Users },
];

interface DashboardSidebarProps {
  role: SidebarRole;
  userName?: string;
  userEmail?: string;
  unreadCount?: number;
  onLogout?: () => void;
  onNavigate?: () => void;
}

export function DashboardSidebar({
  role,
  userName = role === 'admin' ? 'Civic Administrator' : 'Citizen',
  userEmail = '',
  unreadCount = 0,
  onLogout,
  onNavigate,
}: DashboardSidebarProps) {
  const items = role === 'admin' ? adminNav : citizenNav;

  return (
    <aside className="flex h-full w-64 flex-col justify-between border-r border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-5">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-1">
          <BrandLogo to={role === 'admin' ? '/admin' : '/dashboard'} />
          <ThemeToggle />
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
            {role === 'admin' ? 'Administrator Portal' : 'Citizen Portal'}
          </p>
          <p className="mt-0.5 truncate text-sm font-semibold text-[var(--text-primary)]">{userName}</p>
          {userEmail && <p className="truncate text-xs text-[var(--text-muted)]">{userEmail}</p>}
        </div>

        <nav className="space-y-1" aria-label={`${role} sidebar navigation`}>
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/dashboard' || item.to === '/admin'}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)] font-semibold'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.to === '/notifications' && unreadCount > 0 && (
                  <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-[var(--accent-primary)] px-1.5 py-0.5 text-[11px] font-bold text-[var(--text-on-accent)]">
                    {unreadCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-[var(--border-subtle)] pt-4">
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--status-danger-text)] hover:bg-[var(--status-danger-bg)] transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}

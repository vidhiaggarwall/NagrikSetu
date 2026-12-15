import { useState, type ReactNode } from 'react';
import { Menu, X } from 'lucide-react';
import { DashboardSidebar, type SidebarRole } from './DashboardSidebar';
import { BrandLogo } from './BrandLogo';
import { ThemeToggle } from '../common';

interface DashboardLayoutProps {
  role: SidebarRole;
  title: string;
  subtitle?: string;
  userName?: string;
  userEmail?: string;
  unreadCount?: number;
  onLogout?: () => void;
  actions?: ReactNode;
  children: ReactNode;
}

export function DashboardLayout({
  role,
  title,
  subtitle,
  userName,
  userEmail,
  unreadCount,
  onLogout,
  actions,
  children,
}: DashboardLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-[var(--bg-primary)]">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block lg:shrink-0">
        <div className="sticky top-0 h-screen">
          <DashboardSidebar
            role={role}
            userName={userName}
            userEmail={userEmail}
            unreadCount={unreadCount}
            onLogout={onLogout}
          />
        </div>
      </div>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/45 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 h-full">
            <DashboardSidebar
              role={role}
              userName={userName}
              userEmail={userEmail}
              unreadCount={unreadCount}
              onLogout={onLogout}
              onNavigate={() => setMobileOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-glass)] px-4 backdrop-blur-xl lg:hidden">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation sidebar"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] cursor-pointer"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <BrandLogo to={role === 'admin' ? '/admin' : '/dashboard'} compact />
          </div>
          <ThemeToggle />
        </header>

        <main className="flex-1 py-6">
          <div className="page-shell space-y-6">
            <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-5 sm:flex-row sm:items-center">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                  {title}
                </h1>
                {subtitle && <p className="mt-1 text-sm text-[var(--text-secondary)]">{subtitle}</p>}
              </div>
              {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
            </div>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

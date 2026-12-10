import { useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { gsap } from 'gsap';
import {
  Database,
  Droplets,
  Home,
  LogOut,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  WifiOff,
  type LucideIcon,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { AuthUser } from '../../services/authService';
import type { SectionId } from '../../types/schema';
import { StaggeredMenu, type StaggeredMenuItem } from '../ui/StaggeredMenu';

export interface NavItem {
  id: SectionId;
  label: string;
  group: string;
  icon: LucideIcon;
  badgeCount?: number;
}

interface AppShellProps {
  activeSection: SectionId;
  onSelectSection: (section: SectionId) => void;
  navItems: NavItem[];
  sourceLabel: string;
  seedEnabled: boolean;
  simulateError: boolean;
  onToggleSimulateError: () => void;
  onResetDemoData: () => void;
  onRefreshData: () => void;
  onOpenSchemaAudit: () => void;
  user: AuthUser | null;
  onLogout: () => void;
  children: ReactNode;
}

export function AppShell({
  activeSection,
  onSelectSection,
  navItems,
  sourceLabel,
  seedEnabled,
  simulateError,
  onToggleSimulateError,
  onResetDemoData,
  onRefreshData,
  onOpenSchemaAudit,
  user,
  onLogout,
  children,
}: AppShellProps) {
  const sidebarRef = useRef<HTMLDivElement | null>(null);
  const groups = ['Core', 'Registry', 'Clinical & Stock', 'Administration'];
  const activeItem = navItems.find((n) => n.id === activeSection);

  useLayoutEffect(() => {
    const container = sidebarRef.current;
    if (!container) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return undefined;

    const ctx = gsap.context(() => {
      const items = container.querySelectorAll('.sidebar-stagger-item');
      if (!items.length) return;
      gsap.fromTo(
        items,
        { opacity: 0, x: -14 },
        {
          opacity: 1,
          x: 0,
          duration: 0.42,
          stagger: 0.035,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
      );
    }, container);

    return () => ctx.revert();
  }, []);

  const staggeredItems = useMemo<StaggeredMenuItem[]>(
    () =>
      navItems.map((item) => ({
        id: item.id,
        label: item.label,
        link: `/app/${item.id}`,
        badgeCount: item.badgeCount,
        ariaLabel: `Open ${item.label}`,
      })),
    [navItems],
  );

  const renderNavContent = () => (
    <div ref={sidebarRef} className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-5 py-4">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-800 text-white shadow-xs">
            <Droplets className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <span className="block text-sm font-bold tracking-tight text-slate-900">
              Redline Emergency
            </span>
            <span className="block text-[11px] font-medium text-slate-500">
              Blood Bank Admin
            </span>
          </div>
        </Link>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Primary navigation">
        {groups.map((group) => {
          const items = navItems.filter((item) => item.group === group);
          if (items.length === 0) return null;
          return (
            <div key={group}>
              <p className="mb-1.5 px-2.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                {group}
              </p>
              <ul className="space-y-0.5">
                {items.map((item) => {
                  const Icon = item.icon;
                  const isActive = item.id === activeSection;
                  return (
                    <li key={item.id} className="sidebar-stagger-item">
                      <motion.div whileHover={{ x: 3 }} transition={{ duration: 0.14 }}>
                        <Link
                          to={`/app/${item.id}`}
                          onClick={() => onSelectSection(item.id)}
                          aria-current={isActive ? 'page' : undefined}
                          className={`relative flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm font-medium transition-colors ${
                            isActive
                              ? 'text-red-900'
                              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                          }`}
                        >
                          {isActive && (
                            <motion.span
                              layoutId="sidebar-active-pill"
                              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                              className="absolute inset-0 rounded-lg border border-red-200/80 bg-red-50/90"
                              aria-hidden="true"
                            />
                          )}
                          <span className="relative z-10 flex items-center gap-2.5">
                            <Icon
                              className={`h-4 w-4 ${isActive ? 'text-red-700' : 'text-slate-400'}`}
                              aria-hidden="true"
                            />
                            <span>{item.label}</span>
                          </span>
                          {item.badgeCount !== undefined && (
                            <span
                              className={`relative z-10 rounded-full px-2 py-0.5 text-[11px] tabular-nums ${
                                isActive
                                  ? 'bg-red-100 font-semibold text-red-800'
                                  : 'bg-slate-100 text-slate-500'
                              }`}
                            >
                              {item.badgeCount}
                            </span>
                          )}
                        </Link>
                      </motion.div>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-slate-200 p-3">
        <button
          type="button"
          onClick={onOpenSchemaAudit}
          className="flex w-full items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100"
        >
          <ShieldAlert className="h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
          <div>
            <span className="block font-semibold text-slate-900">Schema Audit &amp; Notes</span>
            <span className="block text-[11px] text-slate-500">MySQL contract &amp; assumptions</span>
          </div>
        </button>

        {user && (
          <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3">
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-900">{user.name}</p>
              <p className="truncate text-[11px] text-slate-500">{user.role}</p>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-red-800 px-3 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-red-900"
              aria-label="Sign out from sidebar"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#faf9f6] text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:block">
        <div className="sticky top-0 h-screen">{renderNavContent()}</div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <StaggeredMenu
                position="left"
                colors={['#fee2e2', '#dc2626', '#991b1b']}
                accentColor="#991b1b"
                menuButtonColor="#0f172a"
                openMenuButtonColor="#991b1b"
                items={staggeredItems}
                activeId={activeSection}
                onSelectItem={(item) => onSelectSection(item.id as SectionId)}
                footerSlot={
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={onOpenSchemaAudit}
                      className="flex w-full items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <ShieldAlert className="h-4 w-4 text-red-700" aria-hidden="true" />
                      Schema Audit &amp; Notes
                    </button>
                    {user && (
                      <button
                        type="button"
                        onClick={onLogout}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-red-800 px-3 py-2 text-xs font-semibold text-white hover:bg-red-900"
                      >
                        <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                        Sign Out ({user.name})
                      </button>
                    )}
                  </div>
                }
              />

              <div>
                <h1 className="text-base font-semibold text-slate-900 sm:text-lg">
                  {activeItem?.label ?? 'Dashboard'}
                </h1>
                <p className="text-xs text-slate-500">
                  Blood Bank Management System • Schema-aligned console
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700">
                <Database className="h-3.5 w-3.5 text-red-700" aria-hidden="true" />
                {sourceLabel}
              </span>

              {seedEnabled ? (
                <>
                  <button
                    type="button"
                    onClick={onToggleSimulateError}
                    aria-pressed={simulateError}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                      simulateError
                        ? 'border-red-300 bg-red-50 text-red-800'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                    title="Toggle simulated API error state for review"
                  >
                    <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
                    {simulateError ? 'Error Mode On' : 'Test Error State'}
                  </button>

                  <button
                    type="button"
                    onClick={onResetDemoData}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50"
                    title="Restore initial MySQL seed dataset"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Reset Seed
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={onRefreshData}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50"
                  title="Refresh data from backend API"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Refresh
                </button>
              )}

              <Link
                to="/"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50"
                title="Landing page"
              >
                <Home className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Home</span>
              </Link>

              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 rounded-lg bg-red-800 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-red-900"
                title="Sign out of console"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sign Out
              </button>
            </div>
          </div>

          <div className="border-t border-slate-100 bg-slate-50/90 px-4 py-1.5 text-[11px] text-slate-600 sm:px-6">
            {seedEnabled
              ? 'Seed Mode active: Sample dates come from the supplied SQL inserts and are not treated as live timestamps. UI records do not imply medical eligibility.'
              : 'Live Backend Mode active: Displaying records returned by your configured REST API. UI records do not replace accredited clinical clearance.'}
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}

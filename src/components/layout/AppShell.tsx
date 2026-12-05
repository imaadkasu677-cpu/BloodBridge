import { useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Database,
  Droplets,
  Menu,
  RotateCcw,
  ShieldAlert,
  WifiOff,
  X,
  type LucideIcon,
} from 'lucide-react';
import type { SectionId } from '../../types/schema';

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
  simulateError: boolean;
  onToggleSimulateError: () => void;
  onResetDemoData: () => void;
  onOpenSchemaAudit: () => void;
  children: ReactNode;
}

export function AppShell({
  activeSection,
  onSelectSection,
  navItems,
  sourceLabel,
  simulateError,
  onToggleSimulateError,
  onResetDemoData,
  onOpenSchemaAudit,
  children,
}: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const groups = ['Core', 'Registry', 'Clinical & Stock', 'Administration'];
  const activeItem = navItems.find((n) => n.id === activeSection);

  const renderNavContent = (onAfterSelect?: () => void) => (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-800 text-white shadow-xs">
          <Droplets className="h-5 w-5" />
        </div>
        <div>
          <span className="block text-sm font-bold tracking-tight text-slate-900">Redline Emergency</span>
          <span className="block text-[11px] font-medium text-slate-500">
            Blood Bank Admin
          </span>
        </div>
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
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectSection(item.id);
                          onAfterSelect?.();
                        }}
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
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className="border-t border-slate-200 p-3">
        <button
          type="button"
          onClick={() => {
            onOpenSchemaAudit();
            onAfterSelect?.();
          }}
          className="flex w-full items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100"
        >
          <ShieldAlert className="h-4 w-4 shrink-0 text-red-700" />
          <div>
            <span className="block font-semibold text-slate-900">Schema Audit & Notes</span>
            <span className="block text-[11px] text-slate-500">MySQL contract & assumptions</span>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:block">
        <div className="sticky top-0 h-screen">{renderNavContent()}</div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-900/45"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -272 }}
              animate={{ x: 0 }}
              exit={{ x: -272 }}
              transition={{ type: 'spring', stiffness: 380, damping: 34 }}
              className="relative z-10 h-full w-68 bg-white shadow-xl"
            >
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="absolute top-3.5 right-3 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close navigation menu"
              >
                <X className="h-4 w-4" />
              </button>
              {renderNavContent(() => setMobileOpen(false))}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-4 w-4" />
              </button>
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
            </div>
          </div>

          <div className="border-t border-slate-100 bg-slate-50/90 px-4 py-1.5 text-[11px] text-slate-600 sm:px-6">
            Note: Sample dates come from the supplied SQL inserts and are not treated as live timestamps. UI records do not imply medical eligibility or clinical clearance.
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}

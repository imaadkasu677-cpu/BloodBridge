import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  RefreshCw,
  ShieldAlert,
  X,
  type LucideIcon,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { AuthUser } from '../../services/authService';
import type { SectionId } from '../../types/schema';
import { BloodBridgeLogo } from '../BloodBridgeLogo';

const NAV_GROUPS = ['Core', 'Registry', 'Clinical & Stock', 'Administration'] as const;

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

interface DropdownItem {
  id?: SectionId;
  label: string;
  href?: string;
  badgeCount?: number;
  icon?: LucideIcon;
  active?: boolean;
  onSelect?: () => void;
}

interface DropdownMenuProps {
  label: string;
  items: DropdownItem[];
  active?: boolean;
  align?: 'left' | 'right';
  triggerContent?: ReactNode;
  triggerAriaLabel?: string;
  triggerClassName?: string;
}

function DropdownMenu({
  label,
  items,
  active = false,
  align = 'left',
  triggerContent,
  triggerAriaLabel,
  triggerClassName = '',
}: DropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const focusLastOnOpen = useRef(false);

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const menuItems = menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]');
    const target = focusLastOnOpen.current ? menuItems?.[menuItems.length - 1] : menuItems?.[0];
    target?.focus();
    focusLastOnOpen.current = false;
  }, [open]);

  const focusMenuItem = (current: HTMLElement, direction: -1 | 1) => {
    const menuItems = Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [],
    );
    if (menuItems.length === 0) return;
    const currentIndex = menuItems.indexOf(current);
    const nextIndex = (currentIndex + direction + menuItems.length) % menuItems.length;
    menuItems[nextIndex].focus();
  };

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    focusLastOnOpen.current = event.key === 'ArrowUp';
    setOpen(true);
  };

  const handleMenuItemKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      focusMenuItem(event.currentTarget, event.key === 'ArrowDown' ? 1 : -1);
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      const menuItems = menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]');
      const target = event.key === 'Home' ? menuItems?.[0] : menuItems?.[menuItems.length - 1];
      target?.focus();
    }
  };

  const closeMenu = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-label={triggerAriaLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((previous) => !previous)}
        onKeyDown={handleTriggerKeyDown}
        className={`inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors duration-150 ${
          active
            ? 'bg-[#8B1E3F]/25 text-[#F5E9ED]'
            : 'text-[#B8AAB0] hover:bg-white/[0.06] hover:text-[#F5E9ED]'
        } ${triggerClassName}`}
      >
        {triggerContent ?? label}
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      <div
        ref={menuRef}
        id={menuId}
        role="menu"
        aria-label={`${label} menu`}
        hidden={!open}
        className={`absolute top-[calc(100%+0.5rem)] z-50 min-w-56 rounded-xl border border-white/10 bg-[#18181D]/[0.98] p-1.5 shadow-xl shadow-black/40 backdrop-blur-xl ${
          align === 'right' ? 'right-0' : 'left-0'
        }`}
        onKeyDown={handleMenuItemKeyDown}
      >
        {items.map((item) => {
          const Icon = item.icon;
          const content = (
            <>
              <span className="flex min-w-0 items-center gap-2.5">
                {Icon && (
                  <Icon
                    className={`h-4 w-4 shrink-0 ${item.active ? 'text-[#D94F70]' : 'text-[#B8AAB0]/80'}`}
                    aria-hidden="true"
                  />
                )}
                <span className="truncate">{item.label}</span>
              </span>
              {item.badgeCount !== undefined && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] tabular-nums ${
                    item.active
                      ? 'bg-[#8B1E3F]/50 font-semibold text-[#F5E9ED]'
                      : 'bg-[#242027] text-[#B8AAB0]'
                  }`}
                >
                  {item.badgeCount}
                </span>
              )}
            </>
          );
          const className = `flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors duration-150 ${
            item.active
              ? 'bg-[#8B1E3F]/25 font-semibold text-[#F5E9ED]'
              : 'text-[#B8AAB0] hover:bg-white/[0.06] hover:text-[#F5E9ED]'
          }`;

          if (item.href) {
            return (
              <Link
                key={item.id ?? item.label}
                to={item.href}
                role="menuitem"
                tabIndex={0}
                aria-current={item.active ? 'page' : undefined}
                className={className}
                onClick={() => {
                  item.onSelect?.();
                  closeMenu();
                }}
              >
                {content}
              </Link>
            );
          }

          return (
            <button
              key={item.id ?? item.label}
              type="button"
              role="menuitem"
              tabIndex={0}
              className={className}
              onClick={() => {
                item.onSelect?.();
                closeMenu();
              }}
            >
              {content}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function getInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0] ?? '')
      .join('')
      .toUpperCase() || 'U'
  );
}

export function AppShell({
  activeSection,
  onSelectSection,
  navItems,
  seedEnabled,
  onRefreshData,
  onOpenSchemaAudit,
  user,
  onLogout,
  children,
}: AppShellProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuButtonRef = useRef<HTMLButtonElement | null>(null);
  const mobileCloseButtonRef = useRef<HTMLButtonElement | null>(null);
  const mobileDrawerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const updateScrollState = () => setIsScrolled(window.scrollY > 8);
    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    return () => window.removeEventListener('scroll', updateScrollState);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    const menuButton = mobileMenuButtonRef.current;
    document.body.style.overflow = 'hidden';
    mobileCloseButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMobileMenuOpen(false);
        return;
      }
      if (event.key !== 'Tab') return;

      const focusable = mobileDrawerRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])',
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      menuButton?.focus();
    };
  }, [mobileMenuOpen]);

  const groupedNavItems = useMemo(
    () =>
      Object.fromEntries(
        NAV_GROUPS.map((group) => [group, navItems.filter((item) => item.group === group)]),
      ) as Record<(typeof NAV_GROUPS)[number], NavItem[]>,
    [navItems],
  );
  const overviewItem = groupedNavItems.Core.find((item) => item.id === 'overview');
  const additionalCoreItems = groupedNavItems.Core.filter((item) => item.id !== 'overview');
  const registryItems = groupedNavItems.Registry;
  const clinicalItems = groupedNavItems['Clinical & Stock'];
  const administrationItems = groupedNavItems.Administration;

  const makeDropdownItems = (items: NavItem[]): DropdownItem[] =>
    items.map((item) => ({
      id: item.id,
      label: item.label,
      href: `/app/${item.id}`,
      badgeCount: item.badgeCount,
      icon: item.icon,
      active: item.id === activeSection,
      onSelect: () => onSelectSection(item.id),
    }));

  const closeMobileMenu = () => setMobileMenuOpen(false);

  const renderMobileNavItem = (item: NavItem) => {
    const isActive = item.id === activeSection;
    const Icon = item.icon;
    return (
      <Link
        key={item.id}
        to={`/app/${item.id}`}
        onClick={() => {
          onSelectSection(item.id);
          closeMobileMenu();
        }}
        aria-current={isActive ? 'page' : undefined}
        className={`flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 ${
          isActive
            ? 'bg-[#8B1E3F]/30 text-[#F5E9ED]'
            : 'text-[#B8AAB0] hover:bg-white/[0.06] hover:text-[#F5E9ED]'
        }`}
      >
        <span className="flex items-center gap-2.5">
          <Icon className={`h-4 w-4 ${isActive ? 'text-[#D94F70]' : 'text-[#B8AAB0]/75'}`} aria-hidden="true" />
          {item.label}
        </span>
        {item.badgeCount !== undefined && (
          <span className="rounded-full bg-[#242027] px-2 py-0.5 text-[11px] tabular-nums text-[#B8AAB0]">
            {item.badgeCount}
          </span>
        )}
      </Link>
    );
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#101014] text-[#F5E9ED]">
      <header
        className={`sticky top-0 z-40 border-b border-white/10 bg-[#18181D]/90 backdrop-blur-xl transition-shadow duration-200 ${
          isScrolled ? 'shadow-lg shadow-black/25' : 'shadow-none'
        }`}
      >
        <div className="mx-auto flex h-16 w-full items-center justify-between gap-3 px-4 sm:px-6 lg:h-[4.5rem] lg:gap-5 lg:px-8">
          <Link to="/" aria-label="BloodBridge home" className="flex min-w-0 shrink-0 items-center gap-3">
            <BloodBridgeLogo size="sm" showTagline={false} />
            <span className="hidden max-w-44 border-l border-white/10 pl-3 text-xs leading-relaxed text-[#B8AAB0] 2xl:block">
              Connecting Donors. Saving Lives.
            </span>
          </Link>

          <nav
            className="hidden min-w-0 flex-1 items-center justify-center gap-1 lg:flex"
            aria-label="Primary navigation"
          >
            {overviewItem && (
              <Link
                to="/app/overview"
                onClick={() => onSelectSection(overviewItem.id)}
                aria-current={activeSection === overviewItem.id ? 'page' : undefined}
                className={`inline-flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors duration-150 ${
                  activeSection === overviewItem.id
                    ? 'bg-[#8B1E3F]/25 text-[#F5E9ED]'
                    : 'text-[#B8AAB0] hover:bg-white/[0.06] hover:text-[#F5E9ED]'
                }`}
              >
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                Overview
              </Link>
            )}
            {additionalCoreItems.map((item) => (
              <Link
                key={item.id}
                to={`/app/${item.id}`}
                onClick={() => onSelectSection(item.id)}
                aria-current={item.id === activeSection ? 'page' : undefined}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 ${
                  item.id === activeSection
                    ? 'bg-[#8B1E3F]/25 text-[#F5E9ED]'
                    : 'text-[#B8AAB0] hover:bg-white/[0.06] hover:text-[#F5E9ED]'
                }`}
              >
                {item.label}
              </Link>
            ))}
            {registryItems.length > 0 && (
              <DropdownMenu
                label="Registry"
                active={registryItems.some((item) => item.id === activeSection)}
                items={makeDropdownItems(registryItems)}
              />
            )}
            {clinicalItems.length > 0 && (
              <DropdownMenu
                label="Clinical & Stock"
                active={clinicalItems.some((item) => item.id === activeSection)}
                items={makeDropdownItems(clinicalItems)}
              />
            )}
            <button
              type="button"
              onClick={onOpenSchemaAudit}
              aria-current={undefined}
              className="inline-flex h-10 items-center gap-2 rounded-lg px-2 text-xs font-medium text-[#B8AAB0] transition-colors duration-150 hover:bg-white/[0.06] hover:text-[#F5E9ED]"
            >
              <ShieldAlert className="h-4 w-4 text-[#D94F70]" aria-hidden="true" />
              Schema Audit &amp; Notes
            </button>
            {administrationItems.length > 0 && (
              <DropdownMenu
                label="Administration"
                active={administrationItems.some((item) => item.id === activeSection)}
                items={makeDropdownItems(administrationItems)}
              />
            )}
          </nav>

          <div className="hidden shrink-0 items-center gap-2 lg:flex">
            {!seedEnabled && (
              <button
                type="button"
                onClick={onRefreshData}
                aria-label="Refresh data"
                title="Refresh data from backend API"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#242027] text-[#B8AAB0] transition-colors duration-150 hover:border-[#D94F70]/40 hover:text-[#F5E9ED]"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            {user && (
              <DropdownMenu
                label="Account"
                align="right"
                triggerAriaLabel={`Account menu for ${user.name}`}
                triggerClassName="h-11 max-w-[13rem] border border-white/10 bg-[#242027] pl-2 pr-2.5"
                triggerContent={
                  <>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D94F70]/35 bg-[#8B1E3F]/35 text-xs font-bold text-[#F5E9ED]">
                      {getInitials(user.name)}
                    </span>
                    <span className="min-w-0 text-left">
                      <span className="block truncate text-xs font-semibold text-[#F5E9ED]">{user.name}</span>
                      <span className="block truncate text-[11px] text-[#B8AAB0]">{user.role}</span>
                    </span>
                  </>
                }
                items={[
                  {
                    label: 'Sign Out',
                    icon: LogOut,
                    onSelect: onLogout,
                  },
                ]}
              />
            )}
          </div>

          <button
            ref={mobileMenuButtonRef}
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-controls="mobile-navigation-drawer"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-[#242027] text-[#F5E9ED] transition-colors duration-150 hover:border-[#D94F70]/40 lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </header>

      <div
        className={`fixed inset-0 z-50 transition-opacity duration-200 lg:hidden ${
          mobileMenuOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        aria-hidden={!mobileMenuOpen}
        inert={!mobileMenuOpen}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-label="Close navigation drawer"
          onClick={closeMobileMenu}
          className="absolute inset-0 h-full w-full bg-black/65"
        />
        <aside
          ref={mobileDrawerRef}
          id="mobile-navigation-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="BloodBridge navigation"
          className={`absolute inset-y-0 right-0 flex w-[min(88vw,24rem)] flex-col border-l border-white/10 bg-[#18181D] shadow-2xl shadow-black/50 transition-transform duration-200 ease-out ${
            mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-4">
            <Link to="/" aria-label="BloodBridge home" onClick={closeMobileMenu}>
              <BloodBridgeLogo size="sm" showTagline={false} />
            </Link>
            <button
              ref={mobileCloseButtonRef}
              type="button"
              aria-label="Close navigation menu"
              onClick={closeMobileMenu}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#242027] text-[#B8AAB0] transition-colors duration-150 hover:text-[#F5E9ED]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-5" aria-label="Mobile navigation">
            {NAV_GROUPS.map((group) => {
              const items = groupedNavItems[group];
              if (items.length === 0 && group !== 'Core') return null;
              return (
                <section key={group} aria-labelledby={`mobile-nav-${group.replace(/\W+/g, '-').toLowerCase()}`}>
                  <h2
                    id={`mobile-nav-${group.replace(/\W+/g, '-').toLowerCase()}`}
                    className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-[#B8AAB0]/70 uppercase"
                  >
                    {group}
                  </h2>
                  <div className="space-y-1">
                    {items.map(renderMobileNavItem)}
                    {group === 'Core' && (
                      <button
                        type="button"
                        onClick={() => {
                          onOpenSchemaAudit();
                          closeMobileMenu();
                        }}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#B8AAB0] transition-colors duration-150 hover:bg-white/[0.06] hover:text-[#F5E9ED]"
                      >
                        <ShieldAlert className="h-4 w-4 text-[#D94F70]" aria-hidden="true" />
                        Schema Audit &amp; Notes
                      </button>
                    )}
                  </div>
                </section>
              );
            })}
          </nav>

          <div className="mt-auto shrink-0 space-y-3 border-t border-white/10 p-4">
            {user && (
              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#242027] p-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#D94F70]/35 bg-[#8B1E3F]/35 text-sm font-bold text-[#F5E9ED]">
                  {getInitials(user.name)}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-[#F5E9ED]">{user.name}</span>
                  <span className="block truncate text-xs text-[#B8AAB0]">{user.role}</span>
                </span>
              </div>
            )}
            {!seedEnabled && (
              <button
                type="button"
                onClick={() => {
                  onRefreshData();
                  closeMobileMenu();
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 bg-[#242027] px-3 py-2.5 text-sm font-medium text-[#B8AAB0] transition-colors duration-150 hover:border-[#D94F70]/40 hover:text-[#F5E9ED]"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Refresh data
              </button>
            )}
            {user && (
              <button
                type="button"
                onClick={() => {
                  onLogout();
                  closeMobileMenu();
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#8B1E3F] to-[#D94F70] px-3 py-2.5 text-sm font-semibold text-[#F5E9ED] shadow-md shadow-[#8B1E3F]/25 transition-opacity duration-150 hover:opacity-90"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign Out
              </button>
            )}
          </div>
        </aside>
      </div>

      <main className="w-full flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}

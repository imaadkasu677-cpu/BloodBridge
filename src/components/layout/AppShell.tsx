import { useEffect, useState, type ReactNode } from 'react';
import { Bell, LogOut, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { AuthUser } from '../../services/authService';
import type { SectionId } from '../../types/schema';
import { BloodBridgeLogo } from '../BloodBridgeLogo';
import { StaggeredMenu } from '../ui/StaggeredMenu';

export interface NavItem {
  id: SectionId;
  label: string;
  group: string;
  icon: typeof Bell;
  badgeCount?: number;
}

interface AppShellProps {
  activeSection: SectionId;
  onSelectSection: (section: SectionId) => void;
  navItems: NavItem[];
  notificationCount?: number;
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
  activeSection, onSelectSection, navItems, notificationCount = 0, sourceLabel, seedEnabled,
  onOpenSchemaAudit, user, onLogout, children,
}: AppShellProps) {
  const [scrolled, setScrolled] = useState(false);
  const initials = user?.name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join('');

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 4);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  const menuItems = navItems.map((item) => {
    const Icon = item.icon;
    return {
      id: item.id,
      label: item.id === 'recipients' ? 'Patients' : item.id === 'blood-tests' ? 'Screening Records' : item.label,
      group: item.id === 'overview' ? undefined : item.id === 'appointments' ? 'Clinical & Stock' : item.id === 'transactions' ? 'Administration' : item.group,
      icon: <Icon className="h-4 w-4 text-[#00BFA6]" aria-hidden="true" />,
      link: `/app/${item.id}`,
      badgeCount: item.badgeCount,
    };
  });

  return (
    <div className="flex min-h-screen flex-col bg-[#071C20] text-[#F1F5F9]">
      <header className={`sticky top-0 z-30 border-b border-[#285057]/70 bg-[#071C20]/90 backdrop-blur-xl transition-shadow ${scrolled ? 'shadow-lg shadow-black/25' : ''}`}>
        <div className="mx-auto flex h-[72px] w-full max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/app/overview" onClick={() => onSelectSection('overview')} className="flex min-w-0 items-center gap-3">
            <BloodBridgeLogo size="sm" showText={false} />
            <span className="min-w-0">
              <span className="block text-sm font-bold tracking-tight">Blood<span className="text-[#FF4F87]">Bridge</span></span>
              <span className="hidden text-[10px] font-medium text-[#B4C8C9] sm:block">Healthcare Command Center</span>
            </span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden items-center gap-2 rounded-full border border-[#285057] bg-[#102B30] px-3 py-1.5 text-[11px] text-[#B4C8C9] md:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#00BFA6] shadow-[0_0_8px_#00BFA6]" />
              {seedEnabled ? 'Demo data' : sourceLabel || 'Connected'}
            </span>
            <button type="button" onClick={() => onSelectSection('requests')} aria-label={`Open pending blood requests${notificationCount ? `, ${notificationCount} pending` : ''}`} className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#285057]/70 bg-[#102B30] text-[#B4C8C9] transition hover:border-[#FF4F87]/50 hover:text-[#FF4F87]">
              <Bell className="h-4 w-4" aria-hidden="true" />
              {notificationCount > 0 && <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#FF4F87]" />}
            </button>
            {user && <div className="flex items-center gap-2 sm:gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#FF4F87]/40 bg-[#FF4F87]/15 text-xs font-bold text-[#FF4F87]">{initials}</span>
              <span className="hidden max-w-36 sm:block"><span className="block truncate text-xs font-semibold">{user.name}</span><span className="block truncate text-[10px] text-[#B4C8C9]">{user.role}</span></span>
            </div>}
            <StaggeredMenu
              position="left"
              items={menuItems}
              activeId={activeSection}
              displayItemNumbering={false}
              menuButtonColor="#F1F5F9"
              openMenuButtonColor="#FF4F87"
              panelSubtitle={user ? `${user.name} · ${user.role}` : 'Healthcare Command Center'}
              toggleContent={<span className="grid gap-[3px]" aria-hidden="true"><i className="h-[3px] w-[3px] rounded-full bg-current"/><i className="h-[3px] w-[3px] rounded-full bg-current"/><i className="h-[3px] w-[3px] rounded-full bg-current"/></span>}
              onSelectItem={(item) => {
                const section = item.id as SectionId;
                onSelectSection(section);
              }}
              footerSlot={<>
                <button type="button" onClick={onOpenSchemaAudit} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#B4C8C9] hover:bg-white/[.06] hover:text-white"><ShieldAlert className="h-4 w-4 text-[#00BFA6]"/>Schema Audit &amp; Notes</button>
                {user && <button type="button" onClick={onLogout} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#B4C8C9] hover:bg-[#FF4F87]/15 hover:text-[#FF4F87]"><LogOut className="h-4 w-4"/>Sign Out</button>}
              </>}
            />
          </div>
        </div>
      </header>
      <main className="w-full flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8"><div className="mx-auto w-full max-w-[1600px]">{children}</div></main>
    </div>
  );
}

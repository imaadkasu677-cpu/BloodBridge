import { useCallback, useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import {
  Activity,
  ArrowLeftRight,
  Building2,
  CalendarClock,
  ClipboardList,
  Droplets,
  FlaskConical,
  HeartHandshake,
  LayoutDashboard,
  Stethoscope,
  UserCheck,
  Users,
  Warehouse,
} from 'lucide-react';
import { AppShell, type NavItem } from './components/layout/AppShell';
import { SchemaAuditModal } from './components/SchemaAuditModal';
import { AnimatedPage } from './components/ui/MotionPrimitives';
import { createSeedDatabase } from './data/mockDatabase';
import { DashboardOverview } from './pages/DashboardOverview';
import { EntitySectionPage } from './pages/EntitySectionPage';
import { bloodBankService } from './services/bloodBankService';
import type { EntityDatabase, SectionId } from './types/schema';

export function App() {
  const [activeSection, setActiveSection] = useState<SectionId>('overview');
  const [prefillFilter, setPrefillFilter] = useState<Record<string, string> | undefined>(undefined);
  const [db, setDb] = useState<EntityDatabase>(() => createSeedDatabase());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [simulateError, setSimulateError] = useState(false);
  const [auditOpen, setAuditOpen] = useState(false);

  const loadSnapshot = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const snapshot = await bloodBankService.getSnapshot();
      setDb(snapshot);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load blood bank records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    bloodBankService
      .getSnapshot()
      .then((snapshot) => {
        if (!active) return;
        setDb(snapshot);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load blood bank records.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleToggleSimulateError = () => {
    const next = !simulateError;
    bloodBankService.simulateError = next;
    setSimulateError(next);
    void loadSnapshot();
  };

  const handleResetDemoData = async () => {
    setLoading(true);
    setError(null);
    try {
      const fresh = await bloodBankService.resetDemoData();
      setDb(fresh);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset demo dataset.');
    } finally {
      setLoading(false);
    }
  };

  const handleNavigate = (section: SectionId, filter?: Record<string, string>) => {
    setPrefillFilter(filter);
    setActiveSection(section);
  };

  const navItems: NavItem[] = useMemo(
    () => [
      { id: 'overview', label: 'Overview', group: 'Core', icon: LayoutDashboard },
      { id: 'donors', label: 'Donors', group: 'Registry', icon: HeartHandshake, badgeCount: db.donors.length },
      { id: 'recipients', label: 'Recipients', group: 'Registry', icon: UserCheck, badgeCount: db.recipients.length },
      { id: 'hospitals', label: 'Hospitals', group: 'Registry', icon: Building2, badgeCount: db.hospitals.length },
      { id: 'blood-banks', label: 'Blood Banks', group: 'Registry', icon: Warehouse, badgeCount: db.bloodBanks.length },
      { id: 'blood-stock', label: 'Blood Inventory', group: 'Clinical & Stock', icon: Droplets, badgeCount: db.bloodStock.length },
      { id: 'donations', label: 'Donations', group: 'Clinical & Stock', icon: Activity, badgeCount: db.donations.length },
      { id: 'requests', label: 'Blood Requests', group: 'Clinical & Stock', icon: ClipboardList, badgeCount: db.requests.length },
      { id: 'transactions', label: 'Transactions', group: 'Clinical & Stock', icon: ArrowLeftRight, badgeCount: db.transactions.length },
      { id: 'blood-tests', label: 'Blood Tests', group: 'Clinical & Stock', icon: FlaskConical, badgeCount: db.bloodTests.length },
      { id: 'doctors', label: 'Doctors', group: 'Administration', icon: Stethoscope, badgeCount: db.doctors.length },
      { id: 'staff', label: 'Staff', group: 'Administration', icon: Users, badgeCount: db.staff.length },
      { id: 'appointments', label: 'Appointments', group: 'Administration', icon: CalendarClock, badgeCount: db.appointments.length },
    ],
    [db],
  );

  const serviceConfig = bloodBankService.getConfig();

  return (
    <MotionConfig reducedMotion="user">
      <AppShell
        activeSection={activeSection}
        onSelectSection={(s) => handleNavigate(s)}
        navItems={navItems}
        sourceLabel={serviceConfig.sourceLabel}
        simulateError={simulateError}
        onToggleSimulateError={handleToggleSimulateError}
        onResetDemoData={() => void handleResetDemoData()}
        onOpenSchemaAudit={() => setAuditOpen(true)}
      >
        <AnimatedPage pageKey={activeSection}>
          {activeSection === 'overview' ? (
            <DashboardOverview
              db={db}
              loading={loading}
              error={error}
              onRetry={() => void loadSnapshot()}
              onNavigate={handleNavigate}
              onOpenSchemaAudit={() => setAuditOpen(true)}
            />
          ) : (
            <EntitySectionPage
              key={`${activeSection}-${JSON.stringify(prefillFilter ?? {})}`}
              section={activeSection}
              db={db}
              loading={loading}
              error={error}
              initialFilters={prefillFilter}
              onRefresh={loadSnapshot}
              onNavigate={handleNavigate}
            />
          )}
        </AnimatedPage>
      </AppShell>

      <SchemaAuditModal open={auditOpen} onClose={() => setAuditOpen(false)} />
    </MotionConfig>
  );
}

export default App;

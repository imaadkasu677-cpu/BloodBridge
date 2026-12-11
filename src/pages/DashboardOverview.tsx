import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowLeftRight,
  AlertCircle,
  ArrowRight,
  Building2,
  CalendarDays,
  CalendarClock,
  ClipboardList,
  Droplets,
  FlaskConical,
  HeartHandshake,
  Network,
  ShieldAlert,
  Warehouse,
} from 'lucide-react';
import { BloodGroupBadge, StatusBadge } from '../components/ui/Badge';
import CountUp from '../components/CountUp';
import BlurText from '../components/BlurText';
import MagicBento from '../components/MagicBento';
import { SpotlightCard } from '../components/ui/SpotlightCard';
import { BLOOD_GROUPS, type EntityDatabase, type SectionId } from '../types/schema';

interface DashboardOverviewProps {
  db: EntityDatabase;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onNavigate: (section: SectionId, prefillFilter?: Record<string, string>) => void;
  onOpenSchemaAudit: () => void;
}

export function DashboardOverview({
  db,
  loading,
  error,
  onRetry,
  onNavigate,
  onOpenSchemaAudit,
}: DashboardOverviewProps) {
  const [selectedBankId, setSelectedBankId] = useState<string>('');
  const [currentDate] = useState(() =>
    new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date()),
  );
  const effectiveBankId =
    selectedBankId && db.bloodBanks.some((b) => String(b.bank_id) === selectedBankId)
      ? selectedBankId
      : db.bloodBanks[0]
        ? String(db.bloodBanks[0].bank_id)
        : '';

  const totalUnits = useMemo(
    () => db.bloodStock.reduce((sum, item) => sum + item.units_available, 0),
    [db.bloodStock],
  );

  const pendingRequests = useMemo(
    () => db.requests.filter((r) => r.request_status === 'Pending'),
    [db.requests],
  );

  const highPriorityPending = useMemo(
    () => pendingRequests.filter((r) => r.priority === 'High').length,
    [pendingRequests],
  );

  const scheduledAppointments = useMemo(
    () => db.appointments.filter((a) => a.appointment_status === 'Scheduled').length,
    [db.appointments],
  );

  const positiveTestsCount = useMemo(
    () =>
      db.bloodTests.filter(
        (t) =>
          t.HIV_result.toLowerCase() === 'positive' ||
          t.Hepatitis_result.toLowerCase() === 'positive' ||
          t.malaria_result.toLowerCase() === 'positive',
      ).length,
    [db.bloodTests],
  );

  const stockByGroup = useMemo(() => {
    const map = new Map<string, { units: number; batches: number; components: string[] }>();
    for (const bg of BLOOD_GROUPS) {
      map.set(bg, { units: 0, batches: 0, components: [] });
    }
    for (const item of db.bloodStock) {
      const entry = map.get(item.blood_group) ?? { units: 0, batches: 0, components: [] };
      entry.units += item.units_available;
      entry.batches += 1;
      if (item.component_type && !entry.components.includes(item.component_type)) {
        entry.components.push(item.component_type);
      }
      map.set(item.blood_group, entry);
    }
    return map;
  }, [db.bloodStock]);

  const maxGroupUnits = useMemo(() => {
    let max = 1;
    stockByGroup.forEach((v) => {
      if (v.units > max) max = v.units;
    });
    return max;
  }, [stockByGroup]);

  const selectedBankStock = useMemo(
    () => db.bloodStock.filter((s) => String(s.bank_id) === effectiveBankId),
    [db.bloodStock, effectiveBankId],
  );

  const recentActivity = useMemo(() => {
    const items: Array<{
      id: string;
      date: string;
      title: string;
      subtitle: string;
      status: string;
      section: SectionId;
    }> = [];

    for (const d of db.donations.slice(-4)) {
      const donor = db.donors.find((x) => x.donor_id === d.donor_id);
      const bank = db.bloodBanks.find((b) => b.bank_id === d.bank_id);
      items.push({
        id: `don-${d.donation_id}`,
        date: d.donation_date,
        title: `Donation #${d.donation_id} • ${donor?.name ?? `Donor #${d.donor_id}`}`,
        subtitle: `${d.blood_group} • ${d.quantity} ml at ${bank?.bank_name ?? `Bank #${d.bank_id}`}`,
        status: d.donation_status,
        section: 'donations',
      });
    }

    for (const t of db.transactions.slice(0, 4)) {
      items.push({
        id: `tx-${t.transaction_id}`,
        date: t.transaction_date,
        title: `Transaction #${t.transaction_id} • ${t.transaction_type}`,
        subtitle: `${t.units_issued} units • Request #${t.request_id} / Stock #${t.stock_id}`,
        status: t.status,
        section: 'transactions',
      });
    }

    for (const a of db.appointments.slice(0, 4)) {
      const donor = db.donors.find((x) => x.donor_id === a.donor_id);
      items.push({
        id: `apt-${a.appointment_id}`,
        date: a.appointment_date,
        title: `Appointment #${a.appointment_id} • ${a.purpose}`,
        subtitle: `${donor?.name ?? `Donor #${a.donor_id}`} at ${a.appointment_time}`,
        status: a.appointment_status,
        section: 'appointments',
      });
    }

    for (const request of db.requests.slice(0, 4)) {
      const recipient = db.recipients.find((x) => x.recipient_id === request.recipient_id);
      items.push({
        id: `request-${request.request_id}`,
        date: request.request_date,
        title: `Request #${request.request_id} · ${recipient?.name ?? `Recipient #${request.recipient_id}`}`,
        subtitle: `${request.blood_group} · ${request.priority} priority`,
        status: request.request_status,
        section: 'requests',
      });
    }

    for (const test of db.bloodTests.slice(0, 4)) {
      const donor = db.donors.find((x) => x.donor_id === test.donor_id);
      items.push({
        id: `test-${test.test_id}`,
        date: test.test_date,
        title: `Screening #${test.test_id} · ${donor?.name ?? `Donor #${test.donor_id}`}`,
        subtitle: `${test.blood_group} donation screening`,
        status: [test.HIV_result, test.Hepatitis_result, test.malaria_result].some((result) => result.toLowerCase() === 'positive') ? 'Review' : 'Recorded',
        section: 'blood-tests',
      });
    }

    for (const stock of db.bloodStock.slice(0, 4)) {
      const bank = db.bloodBanks.find((x) => x.bank_id === stock.bank_id);
      items.push({
        id: `stock-${stock.stock_id}`,
        date: stock.collection_date,
        title: `Stock batch #${stock.stock_id} · ${stock.blood_group}`,
        subtitle: `${stock.units_available} units of ${stock.component_type} at ${bank?.bank_name ?? `Bank #${stock.bank_id}`}`,
        status: 'Recorded',
        section: 'blood-stock',
      });
    }

    return items.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);
  }, [db]);

  if (error) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center justify-center rounded-xl border border-[#FF4F87]/40 bg-[#FF4F87]/20 px-6 py-12 text-center"
      >
        <AlertCircle className="h-8 w-8 text-[#FF4F87]" />
        <h2 className="mt-3 text-base font-semibold text-[#F1F5F9]">Dashboard data failed to load</h2>
        <p className="mt-1 max-w-md text-xs text-[#B4C8C9]">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-lg bg-gradient-to-r from-[#FF4F87] to-[#FF4F87] px-4 py-2 text-xs font-medium text-[#F1F5F9] shadow-md shadow-[#FF4F87]/30 hover:opacity-90"
        >
          Retry
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-28 animate-pulse rounded-xl border border-[#285057]/70 bg-[#102B30] p-5" />
        ))}
      </div>
    );
  }

  const kpis = [
    {
      label: 'Registered Donors',
      value: db.donors.length,
      detail: `${new Set(db.donors.map((d) => d.city)).size} cities represented`,
      icon: HeartHandshake,
      section: 'donors' as SectionId,
    },
    {
      label: 'Inventory Units',
      value: totalUnits,
      detail: `Across ${db.bloodStock.length} stock batches`,
      icon: Droplets,
      section: 'blood-stock' as SectionId,
    },
    {
      label: 'Pending Requests',
      value: pendingRequests.length,
      detail: `${highPriorityPending} marked High priority`,
      icon: ClipboardList,
      section: 'requests' as SectionId,
    },
    {
      label: 'Scheduled Appointments',
      value: scheduledAppointments,
      detail: `${db.appointments.length} total appointments`,
      icon: CalendarClock,
      section: 'appointments' as SectionId,
    },
    {
      label: 'Partner Hospitals & Banks',
      value: db.hospitals.length + db.bloodBanks.length,
      detail: `${db.hospitals.length} hospitals • ${db.bloodBanks.length} blood banks`,
      icon: Building2,
      section: 'hospitals' as SectionId,
    },
    {
      label: 'Positive Test Flags',
      value: positiveTestsCount,
      detail: `Out of ${db.bloodTests.length} screening records`,
      icon: FlaskConical,
      section: 'blood-tests' as SectionId,
    },
  ];

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-2xl border border-[#285057]/80 bg-[radial-gradient(ellipse_at_100%_0%,rgba(0,191,166,.18),transparent_45%),linear-gradient(120deg,#10343A,#102B30_55%,#071C20)] p-5 shadow-xl shadow-black/20 sm:p-7">
        <div className="pointer-events-none absolute -right-12 -top-20 h-56 w-56 rounded-full bg-[#FF4F87]/10 blur-3xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.18em] text-[#00BFA6]">Operations overview</p>
            <div role="heading" aria-level={1} className="mt-2 text-2xl font-bold tracking-tight text-[#F1F5F9] sm:text-3xl">
              <BlurText text="Welcome Back" trigger="load" effect="blur" animateBy="words" delay={70} stepDuration={0.35} className="m-0 text-inherit" />
            </div>
            <p className="mt-1 max-w-xl text-sm text-[#B4C8C9]">Your blood donation network, connected and ready.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-xl border border-[#00BFA6]/25 bg-[#071C20]/55 px-3 py-2 text-xs text-[#B4C8C9]">
            <span className={`h-1.5 w-1.5 rounded-full ${loading ? 'animate-pulse bg-[#FBBF24]' : 'bg-[#00BFA6] shadow-[0_0_8px_#00BFA6]'}`} />
            {loading ? 'Syncing records' : 'Records current'}
          </span>
          <div className="flex items-center gap-2 rounded-xl border border-[#285057]/80 bg-[#071C20]/55 px-3 py-2 text-xs text-[#B4C8C9]">
            <CalendarDays className="h-4 w-4 text-[#FF4F87]" aria-hidden="true" />
            {currentDate}
          </div>
          </div>
        </div>
      </section>

      {/* KPI Cards */}
      <MagicBento
        columns={3}
        rowHeight={164}
        gap={14}
        radius={18}
        theme="dark"
        glowColor="#00BFA6"
        enableBorderGlow
        enableSpotlight
        spotlightRadius={270}
        enableStars={false}
        enableTilt={false}
        enableMagnetism={false}
        clickEffect={false}
        intro
        items={kpis.map((kpi) => {
          const Icon = kpi.icon;
          return {
            id: kpi.label,
            title: kpi.label,
            description: kpi.detail,
            onClick: () => onNavigate(kpi.section),
            content: (
              <div className="flex h-full min-h-[136px] flex-col justify-between rounded-[inherit] bg-[radial-gradient(ellipse_at_100%_0%,rgba(0,191,166,.12),transparent_55%)] p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[.14em] text-[#00BFA6]">Live records</p>
                    <p className="mt-1 text-xs font-medium text-[#B4C8C9]">{kpi.label}</p>
                  </div>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#FF4F87]/30 bg-[#FF4F87]/10 text-[#FF4F87]"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                </div>
                <div className="flex items-end justify-between gap-2">
                  <CountUp to={kpi.value} from={0} duration={0.9} trigger="view" separator="," className="text-3xl font-bold leading-none tracking-tight text-[#F1F5F9] tabular-nums" />
                  <p className="max-w-[52%] text-right text-[10px] leading-relaxed text-[#B4C8C9]">{kpi.detail}</p>
                </div>
              </div>
            ),
          };
        })}
      />

      <SpotlightCard className="rounded-2xl" ambientGlow={false}>
      <section aria-labelledby="network-overview-heading" className="rounded-2xl border-0 bg-[#102B30] p-5 shadow-lg shadow-black/20 sm:p-6">
        <div className="flex items-center gap-2">
          <Network className="h-4 w-4 text-[#00BFA6]" aria-hidden="true" />
          <h2 id="network-overview-heading" className="text-sm font-semibold text-[#F1F5F9]">Blood Network Overview</h2>
          <span className="ml-auto rounded-full border border-[#00BFA6]/25 bg-[#00BFA6]/10 px-2.5 py-1 text-[10px] font-medium text-[#00BFA6]">Connected records</span>
        </div>
        <div className="mt-5 grid items-center gap-3 sm:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr]">
          {[
            { label: 'Donors', value: db.donors.length, icon: HeartHandshake, section: 'donors' as SectionId },
            { label: 'Blood Banks', value: db.bloodBanks.length, icon: Warehouse, section: 'blood-banks' as SectionId },
            { label: 'Hospitals', value: db.hospitals.length, icon: Building2, section: 'hospitals' as SectionId },
            { label: 'Recipients', value: db.recipients.length, icon: HeartHandshake, section: 'recipients' as SectionId },
          ].map((node, index) => {
            const Icon = node.icon;
            return <div key={node.label} className="contents">
              <button type="button" onClick={() => onNavigate(node.section)} className="group flex items-center gap-3 rounded-xl border border-[#285057]/70 bg-[#10343A]/70 p-3 text-left transition hover:border-[#00BFA6]/50 hover:bg-[#00BFA6]/[.07]">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#00BFA6]/20 bg-[#00BFA6]/10 text-[#00BFA6]"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                <span><span className="block text-xl font-bold tabular-nums text-[#F1F5F9]">{node.value.toLocaleString()}</span><span className="block text-[11px] text-[#B4C8C9]">{node.label}</span></span>
              </button>
              {index < 3 && <span className="hidden h-px w-full animate-pulse bg-gradient-to-r from-[#00BFA6]/50 to-[#FF4F87]/50 motion-reduce:animate-none sm:block" aria-hidden="true" />}
            </div>;
          })}
        </div>
      </section>
      </SpotlightCard>

      {/* Stock Matrix + Bank Stock */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section
          aria-labelledby="stock-matrix-heading"
          className="rounded-xl border border-[#285057]/70 bg-[#102B30] p-5 shadow-lg shadow-black/25 lg:col-span-2"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 id="stock-matrix-heading" className="text-sm font-semibold text-[#F1F5F9]">
                Stock Levels by Blood Group
              </h2>
              <p className="text-xs text-[#B4C8C9]">
                Recorded units across all banks (select a group to filter inventory)
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('blood-stock')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF4F87] hover:text-[#F1F5F9]"
            >
              View full inventory
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {BLOOD_GROUPS.map((group, idx) => {
              const data = stockByGroup.get(group) ?? { units: 0, batches: 0, components: [] };
              const pct = Math.round((data.units / maxGroupUnits) * 100);
              const stockTone = data.units === 0 ? 'text-[#F87171]' : pct < 25 ? 'text-[#FBBF24]' : 'text-[#00BFA6]';
              return (
                <button
                  key={group}
                  type="button"
                  onClick={() => onNavigate('blood-stock', { bloodGroup: group })}
                  className="rounded-lg border border-[#285057]/70 bg-[#10343A] p-3 text-left transition-colors hover:border-[#FF4F87]/45 hover:bg-[#FF4F87]/15"
                >
                  <div className="flex items-center justify-between">
                    <BloodGroupBadge group={group} />
                    <span className={`text-sm font-bold tabular-nums ${stockTone}`}>
                      {data.units} units
                    </span>
                  </div>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#071C20]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.5, delay: idx * 0.04, ease: [0.22, 1, 0.36, 1] }}
                      className={`h-full rounded-full ${data.units === 0 ? 'bg-[#F87171]' : pct < 25 ? 'bg-[#FBBF24]' : 'bg-gradient-to-r from-[#00BFA6] to-[#FF4F87]'}`}
                    />
                  </div>
                  <p className="mt-1.5 truncate text-[11px] text-[#B4C8C9]">
                    {data.batches} batch(es)
                    {data.components.length > 0 ? ` • ${data.components.join(', ')}` : ''}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Bank Stock Lookup (GetAvailableStockByBank) */}
        <section
          aria-labelledby="bank-stock-heading"
          className="rounded-xl border border-[#285057]/70 bg-[#102B30] p-5 shadow-lg shadow-black/25"
        >
          <div className="flex items-center gap-2">
            <Warehouse className="h-4 w-4 text-[#FF4F87]" aria-hidden="true" />
            <h2 id="bank-stock-heading" className="text-sm font-semibold text-[#F1F5F9]">
              Stock by Blood Bank
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-[#B4C8C9]">
            Mirrors{' '}
            <code className="rounded border border-[#285057]/70 bg-[#10343A] px-1 py-0.5 text-[11px] text-[#FF4F87]">
              GetAvailableStockByBank
            </code>
          </p>

          <label htmlFor="dashboard-bank-select" className="sr-only">
            Select blood bank
          </label>
          <select
            id="dashboard-bank-select"
            value={effectiveBankId}
            onChange={(e) => setSelectedBankId(e.target.value)}
            disabled={db.bloodBanks.length === 0}
            className="mt-3 w-full rounded-lg border border-[#285057] bg-[#10343A] px-3 py-2 text-xs font-medium text-[#F1F5F9] focus:border-[#FF4F87] focus:outline-none disabled:bg-[#071C20] disabled:text-[#B4C8C9]/50"
          >
            {db.bloodBanks.length === 0 ? (
              <option value="">No blood banks available</option>
            ) : (
              db.bloodBanks.map((bank) => (
                <option key={bank.bank_id} value={bank.bank_id}>
                  #{bank.bank_id} — {bank.bank_name} ({bank.city})
                </option>
              ))
            )}
          </select>

          <div className="mt-4 space-y-2.5">
            {selectedBankStock.length === 0 ? (
              <p className="rounded-lg border border-dashed border-[#285057] bg-[#10343A] p-4 text-center text-xs text-[#B4C8C9]">
                No stock batches recorded for this blood bank.
              </p>
            ) : (
              selectedBankStock.map((s) => (
                <div
                  key={s.stock_id}
                  className="flex items-center justify-between rounded-lg border border-[#285057]/70 bg-[#10343A] px-3 py-2.5"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <BloodGroupBadge group={s.blood_group} />
                      <span className="text-xs font-medium text-[#F1F5F9]">{s.component_type}</span>
                    </div>
                    <p className="mt-1 text-[11px] text-[#B4C8C9]">
                      Collected {s.collection_date} • Exp {s.expiry_date}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-[#F1F5F9] tabular-nums">
                    {s.units_available}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Pending Requests + Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section
          aria-labelledby="pending-requests-heading"
          className="rounded-xl border border-[#285057]/70 bg-[#102B30] p-5 shadow-lg shadow-black/25"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 id="pending-requests-heading" className="text-sm font-semibold text-[#F1F5F9]">
                Pending Blood Requests
              </h2>
              <p className="text-xs text-[#B4C8C9]">Sorted with High priority first</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('requests', { status: 'Pending' })}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF4F87] hover:text-[#F1F5F9]"
            >
              Manage requests
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-4 divide-y divide-[#285057]/70">
            {pendingRequests.length === 0 ? (
              <p className="rounded-lg border border-dashed border-[#285057] bg-[#10343A] p-4 text-center text-xs text-[#B4C8C9]">
                No pending blood requests found.
              </p>
            ) : (
              [...pendingRequests]
                .sort((a, b) => (a.priority === b.priority ? 0 : a.priority === 'High' ? -1 : 1))
                .map((req) => {
                  const recipient = db.recipients.find((r) => r.recipient_id === req.recipient_id);
                  const hospital = db.hospitals.find((h) => h.hospital_id === req.hospital_id);
                  return (
                    <div key={req.request_id} className="flex items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-[#F1F5F9]">
                            #{req.request_id} • {recipient?.name ?? `Recipient #${req.recipient_id}`}
                          </span>
                          <BloodGroupBadge group={req.blood_group} />
                        </div>
                        <p className="mt-0.5 truncate text-xs text-[#B4C8C9]">
                          Hospital #{req.hospital_id} ({hospital?.city ?? 'Unknown'}) • Date {req.request_date}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <StatusBadge value={req.priority} />
                        <StatusBadge value={req.request_status} />
                      </div>
                    </div>
                  );
                })
            )}
          </div>
        </section>

        <section
          aria-labelledby="recent-activity-heading"
          className="rounded-xl border border-[#285057]/70 bg-[#102B30] p-5 shadow-lg shadow-black/25"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#FF4F87]" aria-hidden="true" />
              <h2 id="recent-activity-heading" className="text-sm font-semibold text-[#F1F5F9]">
                Recent Recorded Activity
              </h2>
            </div>
            <span className="text-[11px] text-[#B4C8C9]/75">By stored record date</span>
          </div>

          <div className="mt-4 divide-y divide-[#285057]/70">
            {recentActivity.length === 0 ? (
              <p className="rounded-lg border border-dashed border-[#285057] bg-[#10343A] p-4 text-center text-xs text-[#B4C8C9]">
                No dated donations, requests, transactions, screenings, or appointments recorded yet.
              </p>
            ) : (
              recentActivity.map((item) => {
                const ActivityIcon = item.section === 'requests' ? ClipboardList : item.section === 'blood-tests' ? FlaskConical : item.section === 'appointments' ? CalendarClock : item.section === 'blood-stock' ? Droplets : item.section === 'transactions' ? ArrowLeftRight : Activity;
                return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.section)}
                  className="flex w-full items-center justify-between gap-3 rounded-lg px-2 py-2.5 text-left transition-colors hover:bg-white/[0.04]"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#285057]/70 bg-[#10343A] text-[#00BFA6]"><ActivityIcon className="h-4 w-4" aria-hidden="true" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-[#F1F5F9]">{item.title}</p>
                    <p className="truncate text-[11px] text-[#B4C8C9]">
                      {item.date} • {item.subtitle}
                    </p>
                  </div>
                  <StatusBadge value={item.status} />
                </button>
                );
              })
            )}
          </div>
        </section>
      </div>

      {/* Schema Audit Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#285057]/70 bg-[#102B30] px-5 py-4 shadow-lg shadow-black/25">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#FF4F87]" aria-hidden="true" />
          <div>
            <h3 className="text-sm font-semibold text-[#F1F5F9]">
              MySQL Schema Notes & API Readiness
            </h3>
            <p className="text-xs text-[#B4C8C9]">
              7 schema inconsistencies were detected in the supplied SQL (including a stored-procedure target mismatch and missing hospital name column) and documented without silently altering your data model.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenSchemaAudit}
          className="rounded-lg border border-[#FF4F87]/35 bg-[#10343A] px-3.5 py-2 text-xs font-semibold text-[#F1F5F9] transition-colors hover:border-[#FF4F87] hover:bg-[#FF4F87]/25"
        >
          Inspect Schema Findings
        </button>
      </div>
    </div>
  );
}

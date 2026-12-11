import { useEffect, useState, type MouseEvent } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Building2,
  CalendarClock,
  ClipboardList,
  Droplets,
  FlaskConical,
  HeartHandshake,
  ShieldCheck,
  Stethoscope,
  Warehouse,
  type LucideIcon,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { SectionId } from '../types/schema';

interface ModuleCardDef {
  id: SectionId;
  name: string;
  table: string;
  category: string;
  icon: LucideIcon;
}

const MODULES: readonly ModuleCardDef[] = [
  { id: 'donors', name: 'Donors', table: 'donor', category: 'Registry', icon: HeartHandshake },
  { id: 'recipients', name: 'Recipients', table: 'recipient', category: 'Registry', icon: Activity },
  { id: 'hospitals', name: 'Hospitals', table: 'hospital', category: 'Registry', icon: Building2 },
  { id: 'blood-banks', name: 'Blood Banks', table: 'blood_bank', category: 'Registry', icon: Warehouse },
  { id: 'blood-stock', name: 'Blood Inventory', table: 'blood_stock', category: 'Clinical', icon: Droplets },
  { id: 'donations', name: 'Donations', table: 'blood_donation', category: 'Clinical', icon: Activity },
  { id: 'requests', name: 'Blood Requests', table: 'blood_request', category: 'Clinical', icon: ClipboardList },
  { id: 'transactions', name: 'Transactions', table: 'blood_transaction', category: 'Clinical', icon: ArrowRight },
  { id: 'blood-tests', name: 'Blood Tests', table: 'blood_test', category: 'Lab Safety', icon: FlaskConical },
  { id: 'doctors', name: 'Doctors', table: 'doctor', category: 'Staffing', icon: Stethoscope },
  { id: 'staff', name: 'Staff', table: 'staff', category: 'Staffing', icon: ShieldCheck },
  { id: 'appointments', name: 'Appointments', table: 'appointment', category: 'Scheduling', icon: CalendarClock },
] as const;

export function ModuleShowcaseGrid() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [spotlight, setSpotlight] = useState<{ index: number; x: number; y: number } | null>(null);

  useEffect(() => {
    if (paused) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % MODULES.length);
    }, 1700);
    return () => window.clearInterval(timer);
  }, [paused]);

  const handleMouseMove = (index: number, e: MouseEvent<HTMLAnchorElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpotlight({
      index,
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <div
      className="mt-7 grid gap-3.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
      onMouseLeave={() => {
        setPaused(false);
        setSpotlight(null);
      }}
    >
      {MODULES.map((mod, idx) => {
        const Icon = mod.icon;
        const isHighlighted = idx === activeIndex;
        const row = Math.floor(idx / 4);
        const col = idx % 4;
        const diagonalDelay = (row + col) * 0.055;
        const spot = spotlight?.index === idx ? spotlight : null;

        return (
          <motion.div
            key={mod.table}
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              type: 'spring',
              stiffness: 260,
              damping: 22,
              delay: diagonalDelay,
            }}
            whileHover={{ y: -4, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="relative"
          >
            <Link
              to={`/app/${mod.id}`}
              onMouseEnter={() => {
                setPaused(true);
                setActiveIndex(idx);
              }}
              onMouseMove={(e) => handleMouseMove(idx, e)}
              onFocus={() => {
                setPaused(true);
                setActiveIndex(idx);
              }}
              onBlur={() => setPaused(false)}
              className="group relative flex items-center justify-between gap-3 overflow-hidden rounded-xl border border-[#285057]/70 bg-gradient-to-br from-[#102B30] to-[#10343A] px-4 py-3.5 shadow-md shadow-black/25 transition-all duration-200 hover:border-[#FF4F87]/55 hover:shadow-lg hover:shadow-[#FF4F87]/30"
            >
              {/* Gliding spring highlight ring across the 12 modules */}
              {isHighlighted && (
                <motion.span
                  layoutId="module-active-ring"
                  transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-xl border-2 border-[#FF4F87]/75 bg-[#FF4F87]/20 shadow-[inset_0_0_24px_rgba(255,79,135,0.35)]"
                />
              )}

              {/* Cursor-tracking radial spotlight */}
              {spot && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-opacity duration-200"
                  style={{
                    background: `radial-gradient(200px circle at ${spot.x}px ${spot.y}px, rgba(255, 79, 135, 0.24), rgba(255, 79, 135, 0.2) 45%, transparent 72%)`,
                  }}
                />
              )}

              <div className="relative z-10 flex min-w-0 items-center gap-3">
                <motion.div
                  animate={isHighlighted ? { scale: [1, 1.12, 1], rotate: [0, -6, 0] } : { scale: 1, rotate: 0 }}
                  transition={{ duration: 0.45 }}
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                    isHighlighted
                      ? 'border-[#FF4F87]/50 bg-gradient-to-br from-[#FF4F87] to-[#FF4F87] text-[#F1F5F9] shadow-md shadow-[#FF4F87]/30'
                      : 'border-[#FF4F87]/35 bg-[#10343A] text-[#FF4F87] group-hover:bg-gradient-to-br group-hover:from-[#FF4F87] group-hover:to-[#FF4F87] group-hover:text-[#F1F5F9]'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </motion.div>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-sm font-semibold text-[#F1F5F9]">{mod.name}</p>
                    <span className="hidden rounded bg-[#10343A] px-1.5 py-0.5 text-[10px] font-medium text-[#B4C8C9] sm:inline-block">
                      {mod.category}
                    </span>
                  </div>
                  <p className="truncate font-mono text-[11px] text-[#B4C8C9]">{mod.table}</p>
                </div>
              </div>

              <ArrowUpRight
                className={`relative z-10 h-4 w-4 shrink-0 transition-all duration-200 ${
                  isHighlighted
                    ? 'translate-x-0 translate-y-0 text-[#FF4F87] opacity-100'
                    : '-translate-x-1 translate-y-1 text-[#B4C8C9] opacity-0 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:text-[#FF4F87] group-hover:opacity-100'
                }`}
                aria-hidden="true"
              />
            </Link>
          </motion.div>
        );
      })}
    </div>
  );
}

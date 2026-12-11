import { motion } from 'framer-motion';
import {
  Activity,
  ArrowUpRight,
  Building2,
  ClipboardList,
  Droplets,
  FlaskConical,
  HeartHandshake,
  type LucideIcon,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { SpotlightCard } from './SpotlightCard';
import './BentoGrid.css';

export interface BentoItem {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  metricLabel: string;
  metricValue: string;
  to: string;
  spanClass: string;
  icon: LucideIcon;
  highlights?: string[];
}

const BLOODBRIDGE_BENTO_ITEMS: readonly BentoItem[] = [
  {
    id: 'bento-inventory',
    eyebrow: 'COLD CHAIN MATRIX',
    title: 'Real-Time Blood Stock & Component Tracking',
    description:
      'Monitor Whole Blood, Plasma, Platelets, and Packed RBC inventory across all 8 ABO/Rh groups with collection & expiry visibility.',
    metricLabel: 'Supported Groups',
    metricValue: '8 ABO / Rh',
    to: '/app/blood-stock',
    spanClass: 'md:col-span-4',
    icon: Droplets,
    highlights: ['Whole Blood', 'Fresh Frozen Plasma', 'Platelets', 'Packed RBC'],
  },
  {
    id: 'bento-dispatch',
    eyebrow: 'PRIORITY TRIAGE',
    title: 'Emergency Hospital Requests',
    description:
      'Triage High and Low priority requests from partner hospitals and trace every issued blood unit.',
    metricLabel: 'Triage SLA',
    metricValue: 'High / Low',
    to: '/app/requests',
    spanClass: 'md:col-span-2',
    icon: ClipboardList,
  },
  {
    id: 'bento-donors',
    eyebrow: 'DONOR NETWORK',
    title: 'Donor Registry & Appointments',
    description:
      'Maintain verified donor profiles, blood group lookups, and scheduled bank intake appointments.',
    metricLabel: 'Workflow',
    metricValue: 'End-to-End',
    to: '/app/donors',
    spanClass: 'md:col-span-2',
    icon: HeartHandshake,
  },
  {
    id: 'bento-screening',
    eyebrow: 'CLINICAL SAFETY',
    title: 'Infectious Disease Screening Logs',
    description:
      'Neutrally track HIV, Hepatitis, and Malaria screening results linked directly to each blood donation record.',
    metricLabel: 'Test Panels',
    metricValue: '3 Assays',
    to: '/app/blood-tests',
    spanClass: 'md:col-span-2',
    icon: FlaskConical,
  },
  {
    id: 'bento-hospitals',
    eyebrow: 'CARE NETWORK',
    title: 'Partner Hospitals & Traceability',
    description:
      'Coordinate hospital wards, recipients, doctors, and full request-to-stock transaction logs.',
    metricLabel: 'Relational Tables',
    metricValue: '12 Modules',
    to: '/app/hospitals',
    spanClass: 'md:col-span-2',
    icon: Building2,
  },
] as const;

export function BentoGrid() {
  return (
    <div
      className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-6"
      role="region"
      aria-label="BloodBridge platform bento overview"
    >
      {BLOODBRIDGE_BENTO_ITEMS.map((item, idx) => {
        const Icon = item.icon;
        return (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.35, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
            className={`bb-bento-card ${item.spanClass}`}
          >
            <Link to={item.to} className="block h-full rounded-2xl focus-visible:outline-2">
              <SpotlightCard className="h-full p-5 sm:p-6">
                <div className="flex h-full flex-col justify-between gap-5">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="inline-flex items-center gap-2 rounded-full border border-[#FF4F87]/35 bg-[#FF4F87]/25 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#F1F5F9] uppercase">
                        <span className="bb-bento-pulse h-1.5 w-1.5 rounded-full bg-[#FF4F87]" />
                        {item.eyebrow}
                      </div>

                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#FF4F87]/30 bg-[#10343A] text-[#FF4F87]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                    </div>

                    <h3 className="mt-4 text-base font-bold leading-snug text-[#F1F5F9] sm:text-lg">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#B4C8C9] sm:text-sm">
                      {item.description}
                    </p>

                    {item.highlights && item.highlights.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {item.highlights.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md border border-[#285057]/70 bg-[#10343A] px-2.5 py-1 text-[11px] font-medium text-[#F1F5F9]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between border-t border-[#285057]/70 pt-3.5">
                    <div className="flex items-center gap-2 text-xs">
                      <Activity className="h-3.5 w-3.5 text-[#FF4F87]" aria-hidden="true" />
                      <span className="text-[#B4C8C9]">{item.metricLabel}:</span>
                      <span className="font-semibold text-[#F1F5F9]">{item.metricValue}</span>
                    </div>

                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF4F87]">
                      Open
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </SpotlightCard>
            </Link>
          </motion.div>
        );
      })}
    </div>
  );
}

export default BentoGrid;

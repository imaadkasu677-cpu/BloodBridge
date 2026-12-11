import {
  Activity,
  ArrowLeftRight,
  ClipboardList,
  Droplets,
  FlaskConical,
} from 'lucide-react';
import type { CardSpreadItem } from '../components/ui/CardSpread';
import type { RotatingCardItem } from '../components/ui/RotatingCards';

export const WORKFLOW_SPREAD_CARDS: readonly CardSpreadItem[] = [
  {
    id: 'spread-intake',
    step: '01 / INTAKE',
    title: 'Donor Intake & Booking',
    subtitle: 'donors',
    description: 'Verified donor demographics, ABO/Rh records, and scheduled collection appointments.',
    to: '/app/donors',
    icon: Activity,
  },
  {
    id: 'spread-screening',
    step: '02 / LAB',
    title: 'Infectious Screening',
    subtitle: 'blood-tests',
    description: 'Neutral HIV, Hepatitis, and Malaria assay logs tied to every blood donation.',
    to: '/app/blood-tests',
    icon: FlaskConical,
  },
  {
    id: 'spread-stock',
    step: '03 / COLD CHAIN',
    title: 'Component Inventory',
    subtitle: 'blood-stock',
    description: 'Whole Blood, Plasma, Platelets, and RBC unit batches tracked by bank & expiry.',
    to: '/app/blood-stock',
    icon: Droplets,
  },
  {
    id: 'spread-triage',
    step: '04 / TRIAGE',
    title: 'Emergency Requests',
    subtitle: 'requests',
    description: 'High & Low urgency hospital blood requests prioritized for clinical dispatch.',
    to: '/app/requests',
    icon: ClipboardList,
  },
  {
    id: 'spread-dispatch',
    step: '05 / AUDIT',
    title: 'Verified Dispatch Log',
    subtitle: 'transactions',
    description: 'Full request-to-stock traceability across issues, transfers, and returns.',
    to: '/app/transactions',
    icon: ArrowLeftRight,
  },
];

export const CAPABILITY_ROTATING_CARDS: RotatingCardItem[] = [
  {
    id: 'donor-registry',
    badge: 'DONOR OPERATIONS',
    title: 'Donor & Appointment Registry',
    description:
      'Manage registered donors, blood group lookups, scheduled visits, and intake metrics in one unified registry.',
    subtitle: 'Registry • donor & appointment',
  },
  {
    id: 'blood-stock',
    badge: 'INVENTORY MATRIX',
    title: 'Blood Stock & Batch Inventory',
    description:
      'Track Whole Blood, Plasma, Platelets, and RBC batches by blood bank, collection date, and expiration.',
    subtitle: 'Cold Chain • blood_stock',
  },
  {
    id: 'emergency-dispatch',
    badge: 'DISPATCH TRIAGE',
    title: 'Emergency Requests & Dispatch',
    description:
      'Prioritize High & Low urgency hospital requests and log issue, transfer, and return dispatches in real time.',
    subtitle: 'Priority Triage • blood_request',
  },
  {
    id: 'lab-screening',
    badge: 'LAB SCREENING',
    title: 'Screening & Schema Integrity',
    description:
      'Surface HIV, Hepatitis, and Malaria screening results with built-in SQL constraint validation.',
    subtitle: 'Lab Safety • blood_test',
  },
  {
    id: 'hospital-network',
    badge: 'HOSPITAL NETWORK',
    title: 'Partner Hospitals & Doctors',
    description:
      'Coordinate linked recipient wards, medical specialists, and verified partner hospital registrations.',
    subtitle: 'Care Network • hospital & doctor',
  },
  {
    id: 'audit-trail',
    badge: 'FULL TRACEABILITY',
    title: 'Transactions & Audit Trail',
    description:
      'Cross-link every blood request to exact stock batches with full foreign-key integrity checks.',
    subtitle: 'Traceability • blood_transaction',
  },
];

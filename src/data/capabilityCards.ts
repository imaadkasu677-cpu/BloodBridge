import type { CircularCarouselItem } from '../components/ui/CircularCarousel';

interface CapabilityCardSpec {
  title: string;
  subtitle: string;
  line1: string;
  line2: string;
  line3: string;
  accent: string;
  badge: string;
  iconPath: string;
}

function buildCapabilityCardSvg(spec: CapabilityCardSpec): string {
  const escapeXml = (str: string) =>
    str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="520" viewBox="0 0 520 520">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="100%" stop-color="#f8fafc"/>
    </linearGradient>
    <linearGradient id="bar" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#991b1b"/>
      <stop offset="100%" stop-color="${spec.accent}"/>
    </linearGradient>
  </defs>
  <rect width="520" height="520" rx="28" fill="url(#bg)"/>
  <rect x="1.5" y="1.5" width="517" height="517" rx="27" fill="none" stroke="#e2e8f0" stroke-width="3"/>
  <rect x="0" y="0" width="520" height="14" fill="url(#bar)"/>
  <circle cx="448" cy="94" r="76" fill="#fef2f2"/>
  <rect x="40" y="48" width="96" height="96" rx="22" fill="#fef2f2" stroke="#fecaca" stroke-width="2"/>
  <g transform="translate(64,72) scale(2)" fill="none" stroke="#991b1b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    ${spec.iconPath}
  </g>
  <rect x="40" y="182" width="${Math.min(250, spec.badge.length * 10 + 36)}" height="32" rx="16" fill="#fef2f2" stroke="#fecaca" stroke-width="1.5"/>
  <text x="58" y="203" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="14" font-weight="700" fill="#991b1b">${escapeXml(spec.badge)}</text>
  <text x="40" y="264" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="29" font-weight="700" fill="#0f172a">${escapeXml(spec.title)}</text>
  <text x="40" y="316" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="19" font-weight="400" fill="#475569">${escapeXml(spec.line1)}</text>
  <text x="40" y="348" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="19" font-weight="400" fill="#475569">${escapeXml(spec.line2)}</text>
  <text x="40" y="380" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="19" font-weight="400" fill="#475569">${escapeXml(spec.line3)}</text>
  <line x1="40" y1="432" x2="480" y2="432" stroke="#e2e8f0" stroke-width="2"/>
  <text x="40" y="468" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="16" font-weight="600" fill="#991b1b">${escapeXml(spec.subtitle)}</text>
  <circle cx="470" cy="462" r="7" fill="#991b1b"/>
</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const SPECS: CapabilityCardSpec[] = [
  {
    title: 'Donor & Appointment Registry',
    subtitle: 'Registry • donor & appointment',
    line1: 'Manage registered donors, blood',
    line2: 'group lookups, scheduled visits,',
    line3: 'and intake metrics in one place.',
    accent: '#dc2626',
    badge: 'DONOR OPERATIONS',
    iconPath:
      '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  },
  {
    title: 'Blood Stock & Batch Inventory',
    subtitle: 'Cold Chain • blood_stock',
    line1: 'Track Whole Blood, Plasma,',
    line2: 'Platelets, and RBC batches by',
    line3: 'bank, collection, and expiry.',
    accent: '#b91c1c',
    badge: 'INVENTORY MATRIX',
    iconPath:
      '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
  },
  {
    title: 'Emergency Requests & Dispatch',
    subtitle: 'Priority Triage • blood_request',
    line1: 'Prioritize High & Low urgency',
    line2: 'hospital requests and log issue,',
    line3: 'transfer, and return dispatches.',
    accent: '#991b1b',
    badge: 'DISPATCH TRIAGE',
    iconPath:
      '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
  },
  {
    title: 'Screening & Schema Integrity',
    subtitle: 'Lab Safety • blood_test',
    line1: 'Surface HIV, Hepatitis, and',
    line2: 'Malaria screening results with',
    line3: 'built-in SQL schema validation.',
    accent: '#be123c',
    badge: 'LAB SCREENING',
    iconPath:
      '<path d="M10 2v7.31"/><path d="M14 9.3V1.99"/><path d="M8.5 2h7"/><path d="M14 9.3a6.5 6.5 0 1 1-4 0"/><path d="M5.52 16h12.96"/>',
  },
  {
    title: 'Partner Hospitals & Doctors',
    subtitle: 'Care Network • hospital & doctor',
    line1: 'Coordinate linked recipient',
    line2: 'wards, medical specialists, and',
    line3: 'verified hospital registrations.',
    accent: '#991b1b',
    badge: 'HOSPITAL NETWORK',
    iconPath:
      '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>',
  },
  {
    title: 'Transactions & Audit Trail',
    subtitle: 'Traceability • blood_transaction',
    line1: 'Cross-link every blood request',
    line2: 'to exact stock batches with full',
    line3: 'foreign-key integrity checks.',
    accent: '#dc2626',
    badge: 'FULL TRACEABILITY',
    iconPath:
      '<path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/>',
  },
];

export const CAPABILITY_CAROUSEL_ITEMS: CircularCarouselItem[] = SPECS.map((spec) => ({
  src: buildCapabilityCardSvg(spec),
  alt: `${spec.title} — ${spec.line1} ${spec.line2} ${spec.line3}`,
  title: spec.title,
  subtitle: spec.subtitle,
}));

export function BloodGroupBadge({ group }: { group: string }) {
  return (
    <span className="inline-flex items-center rounded-md border border-red-200 bg-red-50 px-2 py-0.5 text-xs font-semibold tracking-tight text-red-800 tabular-nums">
      {group}
    </span>
  );
}

const STATUS_STYLES: Record<string, string> = {
  done: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  completed: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  negative: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  scheduled: 'border-sky-200 bg-sky-50 text-sky-800',
  pending: 'border-amber-200 bg-amber-50 text-amber-800',
  low: 'border-slate-200 bg-slate-100 text-slate-700',
  high: 'border-red-200 bg-red-50 text-red-800',
  positive: 'border-red-300 bg-red-100 text-red-900',
  cancelled: 'border-slate-200 bg-slate-100 text-slate-600',
  inconclusive: 'border-amber-200 bg-amber-50 text-amber-800',
  donation: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  issue: 'border-sky-200 bg-sky-50 text-sky-800',
  transfer: 'border-indigo-200 bg-indigo-50 text-indigo-800',
  return: 'border-amber-200 bg-amber-50 text-amber-800',
  discard: 'border-rose-200 bg-rose-50 text-rose-800',
};

export function StatusBadge({ value }: { value: string }) {
  const key = value.trim().toLowerCase();
  const classes = STATUS_STYLES[key] ?? 'border-slate-200 bg-slate-100 text-slate-700';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${classes}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-75" aria-hidden="true" />
      {value}
    </span>
  );
}

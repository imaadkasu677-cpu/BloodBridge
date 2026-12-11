export function BloodGroupBadge({ group }: { group: string }) {
  return (
    <span className="inline-flex items-center rounded-md border border-[#FF4F87]/40 bg-[#FF4F87]/25 px-2 py-0.5 text-xs font-semibold tracking-tight text-[#F1F5F9] tabular-nums">
      {group}
    </span>
  );
}

const STATUS_STYLES: Record<string, string> = {
  done: 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300',
  completed: 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300',
  negative: 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300',
  scheduled: 'border-sky-400/35 bg-sky-500/15 text-sky-300',
  pending: 'border-amber-400/35 bg-amber-500/15 text-amber-300',
  low: 'border-[#285057] bg-white/5 text-[#B4C8C9]',
  high: 'border-[#FF4F87]/45 bg-[#FF4F87]/30 text-[#F1F5F9]',
  positive: 'border-[#FF4F87]/60 bg-[#FF4F87]/25 text-[#F1F5F9]',
  cancelled: 'border-[#285057] bg-white/5 text-[#B4C8C9]',
  inconclusive: 'border-amber-400/35 bg-amber-500/15 text-amber-300',
  donation: 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300',
  issue: 'border-sky-400/35 bg-sky-500/15 text-sky-300',
  transfer: 'border-violet-400/35 bg-violet-500/15 text-violet-300',
  return: 'border-amber-400/35 bg-amber-500/15 text-amber-300',
  discard: 'border-[#FF4F87]/45 bg-[#FF4F87]/30 text-[#F1F5F9]',
};

export function StatusBadge({ value }: { value: string }) {
  const key = value.trim().toLowerCase();
  const classes = STATUS_STYLES[key] ?? 'border-[#285057] bg-white/5 text-[#B4C8C9]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${classes}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-85" aria-hidden="true" />
      {value}
    </span>
  );
}

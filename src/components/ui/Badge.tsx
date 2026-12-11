export function BloodGroupBadge({ group }: { group: string }) {
  return (
    <span className="inline-flex items-center rounded-md border border-[#D94F70]/40 bg-[#8B1E3F]/25 px-2 py-0.5 text-xs font-semibold tracking-tight text-[#F5E9ED] tabular-nums">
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
  low: 'border-white/15 bg-white/5 text-[#B8AAB0]',
  high: 'border-[#D94F70]/45 bg-[#8B1E3F]/30 text-[#F5E9ED]',
  positive: 'border-[#D94F70]/60 bg-[#D94F70]/25 text-[#F5E9ED]',
  cancelled: 'border-white/15 bg-white/5 text-[#B8AAB0]',
  inconclusive: 'border-amber-400/35 bg-amber-500/15 text-amber-300',
  donation: 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300',
  issue: 'border-sky-400/35 bg-sky-500/15 text-sky-300',
  transfer: 'border-violet-400/35 bg-violet-500/15 text-violet-300',
  return: 'border-amber-400/35 bg-amber-500/15 text-amber-300',
  discard: 'border-[#D94F70]/45 bg-[#8B1E3F]/30 text-[#F5E9ED]',
};

export function StatusBadge({ value }: { value: string }) {
  const key = value.trim().toLowerCase();
  const classes = STATUS_STYLES[key] ?? 'border-white/15 bg-white/5 text-[#B8AAB0]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${classes}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-85" aria-hidden="true" />
      {value}
    </span>
  );
}

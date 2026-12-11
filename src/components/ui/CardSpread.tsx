import { useState } from 'react';
import { ArrowUpRight, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import './CardSpread.css';

export interface CardSpreadItem {
  id: string;
  step: string;
  title: string;
  subtitle: string;
  description: string;
  to: string;
  icon: LucideIcon;
}

export interface CardSpreadProps {
  cards: readonly CardSpreadItem[];
  className?: string;
}

/**
 * Custom open-source fanned deck of cards that spreads smoothly on hover or tap,
 * styled with BloodBridge's charcoal + burgundy + rose tokens.
 */
export function CardSpread({ cards, className = '' }: CardSpreadProps) {
  const [spreadOpen, setSpreadOpen] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const count = cards.length;
  const mid = (count - 1) / 2;

  return (
    <div
      role="region"
      aria-label="BloodBridge workflow card spread"
      data-component="card-spread"
      onMouseEnter={() => setSpreadOpen(true)}
      onMouseLeave={() => {
        setSpreadOpen(false);
        setHoveredIdx(null);
      }}
      className={`bb-card-spread-stage relative flex min-h-[340px] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#18181D] via-[#141318] to-[#101014] px-4 py-8 sm:min-h-[370px] ${className}`}
    >
      {/* Subtle burgundy ambient glow behind the deck */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(139,30,63,0.34)_0%,transparent_66%)] transition-opacity duration-500 ${
          spreadOpen ? 'opacity-100' : 'opacity-60'
        }`}
      />

      {/* Fanned Deck */}
      <div className="relative flex h-[250px] w-full items-center justify-center sm:h-[265px]">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          const offset = idx - mid;
          const isHovered = hoveredIdx === idx;

          // Compact rest fan vs wide spread on hover/toggle
          const rotateDeg = spreadOpen ? offset * 13 : offset * 4.5;
          const translateX = spreadOpen ? offset * 74 : offset * 14;
          const translateY = spreadOpen
            ? Math.abs(offset) * 10 - (isHovered ? 18 : 0)
            : Math.abs(offset) * 3;
          const scale = isHovered ? 1.05 : 1;
          const zIndex = isHovered ? count + 5 : idx + 1;

          return (
            <Link
              key={card.id}
              to={card.to}
              onMouseEnter={() => setHoveredIdx(idx)}
              onFocus={() => {
                setSpreadOpen(true);
                setHoveredIdx(idx);
              }}
              onBlur={() => setHoveredIdx(null)}
              style={{
                zIndex,
                transform: `translate3d(${translateX}px, ${translateY}px, 0) rotate(${rotateDeg}deg) scale(${scale})`,
              }}
              className={`bb-spread-card absolute flex h-[230px] w-[180px] flex-col justify-between rounded-2xl border p-4 text-left shadow-2xl shadow-black/70 sm:h-[245px] sm:w-[205px] ${
                isHovered
                  ? 'border-[#D94F70]/85 bg-gradient-to-br from-[#2B222F] via-[#242027] to-[#18181D] shadow-[#8B1E3F]/45'
                  : 'border-white/15 bg-gradient-to-br from-[#242027] to-[#18181D]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold text-[#D94F70]">
                    {card.step}
                  </span>
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#D94F70]/35 bg-[#8B1E3F]/25 text-[#D94F70]">
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </div>
                </div>

                <h3 className="mt-3 text-sm font-bold leading-snug text-[#F5E9ED]">
                  {card.title}
                </h3>
                <p className="mt-1.5 text-[11px] leading-relaxed text-[#B8AAB0]">
                  {card.description}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-white/10 pt-2.5 text-[11px] font-medium text-[#D94F70]">
                <span className="truncate">{card.subtitle}</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Interactive hint / mobile toggle button */}
      <div className="relative z-20 mt-4 flex items-center gap-3">
        <button
          type="button"
          onClick={() => setSpreadOpen((prev) => !prev)}
          aria-pressed={spreadOpen}
          className="rounded-full border border-[#D94F70]/35 bg-[#242027] px-3.5 py-1 text-[11px] font-semibold text-[#F5E9ED] transition-colors hover:border-[#D94F70] hover:bg-[#8B1E3F]/30"
        >
          {spreadOpen ? 'Collapse Deck' : 'Hover or Tap to Spread Deck'}
        </button>
      </div>
    </div>
  );
}

export default CardSpread;

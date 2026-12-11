import { useRef, useState, type MouseEvent, type ReactNode } from 'react';
import './SpotlightCard.css';

export interface SpotlightCardProps {
  children: ReactNode;
  spotlightColor?: string;
  secondaryGlowColor?: string;
  className?: string;
  ambientGlow?: boolean;
}

/**
 * Open-source Spotlight Card with cursor-following burgundy/rose radial glow
 * and subtle ambient charcoal + burgundy border animation.
 */
export function SpotlightCard({
  children,
  spotlightColor = 'rgba(255, 79, 135, 0.22)',
  secondaryGlowColor = 'rgba(255, 79, 135, 0.24)',
  className = '',
  ambientGlow = true,
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setCoords({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setCoords((prev) => ({ ...prev, active: true }))}
      onMouseLeave={() => setCoords((prev) => ({ ...prev, active: false }))}
      className={`bb-spotlight-card ${className}`}
    >
      {ambientGlow && (
        <div
          aria-hidden="true"
          className="bb-spotlight-aura pointer-events-none absolute -top-16 -right-16 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(255,79,135,0.4)_0%,transparent_70%)] blur-2xl"
        />
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: coords.active ? 1 : 0,
          background: `radial-gradient(320px circle at ${coords.x}px ${coords.y}px, ${spotlightColor}, ${secondaryGlowColor} 45%, transparent 72%)`,
        }}
      />

      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

export default SpotlightCard;

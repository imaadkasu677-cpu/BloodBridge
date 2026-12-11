import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type WheelEvent,
} from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import './ShaderCard.css';
import './RotatingCards.css';

export interface RotatingCardItem {
  id: string;
  title: string;
  subtitle?: string;
  badge?: string;
  description?: string;
  image?: string;
  alt?: string;
  content?: ReactNode;
}

export interface RotatingCardsProps {
  cards: RotatingCardItem[];
  radius?: number;
  duration?: number;
  cardWidth?: number;
  cardHeight?: number;
  pauseOnHover?: boolean;
  reverse?: boolean;
  draggable?: boolean;
  autoPlay?: boolean;
  mouseWheel?: boolean;
  initialRotation?: number;
  onCardClick?: (card: RotatingCardItem, index: number) => void;
  className?: string;
  cardClassName?: string;
  ariaLabel?: string;
}

function normalizeAngle(deg: number): number {
  const mod = deg % 360;
  return mod < 0 ? mod + 360 : mod;
}

export function RotatingCards({
  cards,
  radius = 360,
  duration = 26,
  cardWidth = 246,
  cardHeight = 252,
  pauseOnHover = true,
  reverse = false,
  draggable = true,
  autoPlay = true,
  mouseWheel = false,
  initialRotation = 0,
  onCardClick,
  className = '',
  cardClassName = '',
  ariaLabel = 'Operational capabilities carousel',
}: RotatingCardsProps) {
  const count = cards.length;
  const step = count > 0 ? 360 / count : 360;

  const ringRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardElsRef = useRef<Array<HTMLDivElement | null>>([]);

  const [isDragging, setIsDragging] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [responsiveScale, setResponsiveScale] = useState(1);

  const angleRef = useRef(initialRotation);
  const velocityRef = useRef(0);
  const targetAngleRef = useRef<number | null>(null);
  const hoverRef = useRef(false);
  const draggingRef = useRef(false);
  const dragMovedRef = useRef(false);
  const lastXRef = useRef(0);
  const lastTimeRef = useRef(0);

  const optionsRef = useRef({
    autoPlay,
    duration,
    pauseOnHover,
    reverse,
    step,
    count,
  });

  useLayoutEffect(() => {
    optionsRef.current = {
      autoPlay,
      duration,
      pauseOnHover,
      reverse,
      step,
      count,
    };
  });

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof ResizeObserver === 'undefined') return undefined;

    const updateScale = () => {
      const w = stage.clientWidth;
      if (w <= 0) return;
      if (w < 460) setResponsiveScale(0.68);
      else if (w < 740) setResponsiveScale(0.84);
      else setResponsiveScale(1);
    };
    updateScale();

    const ro = new ResizeObserver(updateScale);
    ro.observe(stage);
    return () => ro.disconnect();
  }, []);

  const syncActiveIndex = useCallback((deg: number) => {
    const n = optionsRef.current.count;
    const s = optionsRef.current.step;
    if (n <= 0) return;
    const norm = normalizeAngle(-deg);
    const idx = Math.round(norm / s) % n;
    setActiveIndex((prev) => (prev === idx ? prev : idx));
  }, []);

  const applyCardDepth = useCallback((deg: number) => {
    const n = optionsRef.current.count;
    const s = optionsRef.current.step;
    for (let i = 0; i < n; i += 1) {
      const el = cardElsRef.current[i];
      if (!el) continue;
      const rad = ((i * s + deg) * Math.PI) / 180;
      const facing = Math.cos(rad);
      if (facing <= 0.05) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
      } else {
        const alpha = Math.min(1, 0.35 + facing * 0.65);
        el.style.opacity = alpha.toFixed(3);
        el.style.pointerEvents = 'auto';
      }
    }
  }, []);

  useEffect(() => {
    if (count === 0) return undefined;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

    let rafId = 0;
    let prevTime = performance.now();

    const applyTransform = () => {
      if (ringRef.current) {
        ringRef.current.style.transform = `rotateY(${angleRef.current.toFixed(3)}deg)`;
      }
      applyCardDepth(angleRef.current);
    };

    applyTransform();

    const tick = (now: number) => {
      const dt = Math.min((now - prevTime) / 1000, 0.05);
      prevTime = now;

      const opts = optionsRef.current;
      const isPaused = opts.pauseOnHover && hoverRef.current;

      if (!draggingRef.current) {
        if (targetAngleRef.current !== null) {
          const diff = targetAngleRef.current - angleRef.current;
          if (Math.abs(diff) < 0.08) {
            angleRef.current = targetAngleRef.current;
            targetAngleRef.current = null;
          } else {
            angleRef.current += diff * Math.min(1, dt * 8);
          }
        } else if (Math.abs(velocityRef.current) > 0.25) {
          angleRef.current += velocityRef.current * dt;
          velocityRef.current *= Math.pow(0.06, dt);
        } else {
          velocityRef.current = 0;
          if (opts.autoPlay && !isPaused && !reduced) {
            const degPerSec = (360 / Math.max(4, opts.duration)) * (opts.reverse ? 1 : -1);
            angleRef.current += degPerSec * dt;
          }
        }
      }

      applyTransform();
      syncActiveIndex(angleRef.current);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [count, syncActiveIndex, applyCardDepth]);

  const stepBy = useCallback(
    (deltaCards: number) => {
      const base = targetAngleRef.current ?? angleRef.current;
      targetAngleRef.current = base - deltaCards * step;
      velocityRef.current = 0;
    },
    [step],
  );

  const focusIndex = useCallback(
    (idx: number) => {
      if (count <= 0) return;
      const current = angleRef.current;
      const desiredMod = normalizeAngle(-idx * step);
      const currentMod = normalizeAngle(current);
      let delta = desiredMod - currentMod;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      targetAngleRef.current = current + delta;
      velocityRef.current = 0;
      setActiveIndex(idx);
    },
    [count, step],
  );

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggable) return;
    draggingRef.current = true;
    dragMovedRef.current = false;
    setIsDragging(true);
    targetAngleRef.current = null;
    velocityRef.current = 0;
    lastXRef.current = e.clientX;
    lastTimeRef.current = performance.now();
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastXRef.current;
    const now = performance.now();
    const dt = Math.max(0.008, (now - lastTimeRef.current) / 1000);
    if (Math.abs(dx) > 2) dragMovedRef.current = true;
    const degDelta = dx * 0.28;
    angleRef.current += degDelta;
    velocityRef.current = degDelta / dt;
    lastXRef.current = e.clientX;
    lastTimeRef.current = now;
    if (ringRef.current) {
      ringRef.current.style.transform = `rotateY(${angleRef.current.toFixed(3)}deg)`;
    }
    applyCardDepth(angleRef.current);
    syncActiveIndex(angleRef.current);
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setIsDragging(false);
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
    if (!mouseWheel) return;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    targetAngleRef.current = null;
    angleRef.current -= delta * 0.14;
    applyCardDepth(angleRef.current);
    syncActiveIndex(angleRef.current);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepBy(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepBy(-1);
    }
  };

  const effectiveRadius = Math.round(radius * responsiveScale);
  const effectiveW = Math.round(cardWidth * responsiveScale);
  const effectiveH = Math.round(cardHeight * responsiveScale);
  const activeCard = cards[activeIndex] ?? cards[0];

  return (
    <div
      ref={stageRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      data-component="rotating-cards"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => {
        hoverRef.current = true;
      }}
      onMouseLeave={() => {
        hoverRef.current = false;
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onWheel={handleWheel}
      className={`rotating-cards-stage relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-[#285057]/70 bg-gradient-to-b from-[#10343A] via-[#10343A] to-[#071C20] px-4 py-6 outline-none ${
        draggable ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : ''
      } ${className}`}
    >
      {/* Subtle ambient burgundy radial backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,79,135,0.24),transparent_68%)]"
      />

      {/* 3D Ring */}
      <div
        className="relative flex w-full flex-1 items-center justify-center"
        style={{ minHeight: `${effectiveH + 28}px` }}
      >
        <div
          ref={ringRef}
          className="rotating-cards-ring"
          style={{ width: 0, height: 0 }}
        >
          {cards.map((card, idx) => {
            const rotY = idx * step;
            const isFront = idx === activeIndex;
            return (
              <div
                key={card.id}
                ref={(el) => {
                  cardElsRef.current[idx] = el;
                }}
                role="button"
                tabIndex={0}
                aria-label={card.title}
                aria-pressed={isFront}
                onClick={() => {
                  if (dragMovedRef.current) return;
                  focusIndex(idx);
                  onCardClick?.(card, idx);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    focusIndex(idx);
                    onCardClick?.(card, idx);
                  }
                }}
                style={{
                  width: `${effectiveW}px`,
                  height: `${effectiveH}px`,
                  marginLeft: `${-effectiveW / 2}px`,
                  marginTop: `${-effectiveH / 2}px`,
                  transform: `rotateY(${rotY}deg) translateZ(${effectiveRadius}px)`,
                }}
                className={`rotating-cards-item overflow-hidden rounded-2xl border bg-[#102B30] p-4 text-left shadow-2xl shadow-black/70 ${
                  isFront
                    ? 'border-[#FF4F87]/80 shadow-[#FF4F87]/35'
                    : 'border-[#285057]/70 hover:border-[#FF4F87]/45'
                } ${cardClassName}`}
              >
                {/* Rising luminous burgundy/rose shader flame behind card content */}
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden bg-[#102B30]">
                  <div className="bb-shader-flame absolute -bottom-10 left-1/2 h-40 w-[135%] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_bottom,rgba(255,79,135,0.52)_0%,rgba(255,79,135,0.42)_45%,transparent_76%)] blur-xl" />
                  <div className="bb-shader-ember absolute -bottom-6 left-1/3 h-24 w-32 rounded-full bg-[radial-gradient(circle,rgba(241,245,249,0.18)_0%,rgba(255,79,135,0.28)_50%,transparent_74%)] blur-lg" />
                </div>

                {card.content ? (
                  <div className="relative z-10 h-full">{card.content}</div>
                ) : (
                  <div className="relative z-10 flex h-full flex-col justify-between">
                    {card.image && (
                      <img
                        src={card.image}
                        alt={card.alt ?? card.title}
                        draggable={false}
                        className="h-full w-full rounded-xl object-cover"
                      />
                    )}
                    {!card.image && (
                      <>
                        <div>
                          {card.badge && (
                            <span className="inline-flex items-center rounded-full border border-[#FF4F87]/45 bg-[#FF4F87]/30 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#F1F5F9] uppercase">
                              {card.badge}
                            </span>
                          )}
                          <h3 className="mt-3 text-sm font-bold leading-snug tracking-tight text-[#F1F5F9] sm:text-base">
                            {card.title}
                          </h3>
                          {card.description && (
                            <p className="mt-2 text-xs leading-relaxed text-[#B4C8C9]">
                              {card.description}
                            </p>
                          )}
                        </div>
                        {card.subtitle && (
                          <div className="flex items-center justify-between border-t border-[#285057]/70 pt-2.5 text-[11px] font-medium text-[#FF4F87]">
                            <span className="truncate">{card.subtitle}</span>
                            <span className="h-2 w-2 shrink-0 rounded-full bg-[#FF4F87]" />
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Controls & Active Caption */}
      {activeCard && (
        <div className="relative z-10 mt-2 flex w-full max-w-xl items-center justify-between gap-3 rounded-xl border border-[#285057]/70 bg-[#10343A]/90 px-3.5 py-2 backdrop-blur-xs">
          <button
            type="button"
            onClick={() => stepBy(-1)}
            aria-label="Previous capability card"
            className="rounded-lg border border-[#285057]/70 bg-[#102B30] p-1.5 text-[#F1F5F9] transition-colors hover:border-[#FF4F87]/50 hover:text-[#FF4F87]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="min-w-0 flex-1 text-center">
            <p className="truncate text-xs font-semibold text-[#F1F5F9] sm:text-sm">
              {activeCard.title}
            </p>
            {activeCard.subtitle && (
              <p className="truncate text-[11px] font-medium text-[#FF4F87]">
                {activeCard.subtitle} • {activeIndex + 1}/{count}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => stepBy(1)}
            aria-label="Next capability card"
            className="rounded-lg border border-[#285057]/70 bg-[#102B30] p-1.5 text-[#F1F5F9] transition-colors hover:border-[#FF4F87]/50 hover:text-[#FF4F87]"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

export default RotatingCards;

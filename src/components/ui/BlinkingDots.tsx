import { useId, useMemo } from 'react';
import './BlinkingDots.css';

export interface BlinkingDotsProps {
  columns?: number;
  rows?: number;
  dotRadius?: number;
  dotColor?: string;
  accentColor?: string;
  minOpacity?: number;
  maxOpacity?: number;
  className?: string;
}

/**
 * Deterministic field of blinking telemetry dots styled for BloodBridge.
 */
export function BlinkingDots({
  columns = 18,
  rows = 9,
  dotRadius = 1.6,
  dotColor = '#8B1E3F',
  accentColor = '#D94F70',
  minOpacity = 0.12,
  maxOpacity = 0.78,
  className = '',
}: BlinkingDotsProps) {
  const maskId = `bb-dots-mask-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const width = columns * 32;
  const height = rows * 32;

  const dots = useMemo(() => {
    const items: Array<{
      key: string;
      cx: number;
      cy: number;
      fill: string;
      delay: string;
      duration: string;
    }> = [];

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < columns; c += 1) {
        const seed = (r * 31 + c * 17 + r * c * 7) % 100;
        const isAccent = seed % 5 === 0;
        const delay = ((seed % 34) / 10).toFixed(2);
        const duration = (2.4 + (seed % 26) / 10).toFixed(2);
        items.push({
          key: `${r}-${c}`,
          cx: c * 32 + 16,
          cy: r * 32 + 16,
          fill: isAccent ? accentColor : dotColor,
          delay: `${delay}s`,
          duration: `${duration}s`,
        });
      }
    }
    return items;
  }, [columns, rows, dotColor, accentColor]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none overflow-hidden select-none ${className}`}
      style={
        {
          '--bb-dot-min': String(minOpacity),
          '--bb-dot-max': String(maxOpacity),
        } as React.CSSProperties
      }
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <defs>
          <radialGradient id={maskId} cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="75%" stopColor="#ffffff" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
          <mask id={`${maskId}-m`}>
            <rect width={width} height={height} fill={`url(#${maskId})`} />
          </mask>
        </defs>
        <g mask={`url(#${maskId}-m)`}>
          {dots.map((dot) => (
            <circle
              key={dot.key}
              cx={dot.cx}
              cy={dot.cy}
              r={dotRadius}
              fill={dot.fill}
              className="bb-blinking-dot"
              style={{
                animationDelay: dot.delay,
                animationDuration: dot.duration,
              }}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}

export default BlinkingDots;

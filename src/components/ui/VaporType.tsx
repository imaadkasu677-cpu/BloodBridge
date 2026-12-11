import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

export interface VaporTypeProps {
  phrases: readonly string[];
  intervalMs?: number;
  className?: string;
}

/**
 * Words that condense out of soft rose/burgundy vapor and gently drift away.
 */
export function VaporType({
  phrases,
  intervalMs = 3600,
  className = '',
}: VaporTypeProps) {
  const prefersReducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (phrases.length <= 1 || prefersReducedMotion) return undefined;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % phrases.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [phrases.length, intervalMs, prefersReducedMotion]);

  const activePhrase = phrases[index] ?? phrases[0] ?? '';
  const words = activePhrase.split(' ').filter(Boolean);

  if (prefersReducedMotion) {
    return <span className={className}>{activePhrase}</span>;
  }

  return (
    <span className={`inline-flex flex-wrap items-center gap-x-1.5 ${className}`} aria-live="polite">
      <AnimatePresence mode="wait">
        <motion.span
          key={`${index}-${activePhrase}`}
          className="inline-flex flex-wrap items-center gap-x-1.5"
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          {words.map((word, wIdx) => (
            <motion.span
              key={`${word}-${wIdx}`}
              variants={{
                hidden: {
                  opacity: 0,
                  y: 8,
                  scale: 1.08,
                  filter: 'blur(9px)',
                },
                visible: {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  filter: 'blur(0px)',
                  transition: {
                    duration: 0.55,
                    delay: wIdx * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  },
                },
                exit: {
                  opacity: 0,
                  y: -10,
                  scale: 0.96,
                  filter: 'blur(8px)',
                  transition: {
                    duration: 0.42,
                    delay: wIdx * 0.035,
                    ease: [0.4, 0, 1, 1],
                  },
                },
              }}
              className="inline-block will-change-transform"
            >
              {word}
            </motion.span>
          ))}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export default VaporType;

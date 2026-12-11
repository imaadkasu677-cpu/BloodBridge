import { useEffect, useRef, type CSSProperties } from 'react';
import './BounceCards.css';

type BounceCardImage = string | { src: string; alt?: string };

interface BounceCardsProps {
  images?: BounceCardImage[];
  className?: string;
  style?: CSSProperties;
  containerWidth?: number;
  containerHeight?: number;
  cardSize?: number;
  spread?: number;
  rotation?: number;
  arc?: number;
  animationDelay?: number;
  animationStagger?: number;
  bounciness?: number;
  enableHover?: boolean;
  pushDistance?: number;
  hoverScale?: number;
  borderWidth?: number;
  borderColor?: string;
  radius?: number;
  shadow?: boolean;
  transformStyles?: string[];
  onCardClick?: (index: number) => void;
}

interface Slot {
  x: number;
  y: number;
  rotate: number;
}

interface Body extends Slot {
  scale: number;
  vx: number;
  vy: number;
  vr: number;
  vs: number;
  born: number;
}

const PATTERN = [1, 0.5, -0.3, -1, 0.2, 0.75, -0.6, 0.35, -0.85, 0.1];
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function parseTransform(value?: string): Slot | null {
  if (!value) return null;
  const rotate = value.match(/rotate\(\s*(-?[\d.]+)deg\s*\)/);
  const translate = value.match(/translate\(\s*(-?[\d.]+)px(?:\s*,\s*(-?[\d.]+)px)?\s*\)/);
  return {
    x: translate ? Number(translate[1]) : 0,
    y: translate?.[2] ? Number(translate[2]) : 0,
    rotate: rotate ? Number(rotate[1]) : 0,
  };
}

export function BounceCards({
  images = [],
  className = '',
  style,
  containerWidth = 400,
  containerHeight = 400,
  cardSize = 200,
  spread = 85,
  rotation = 10,
  arc = 0,
  animationDelay = 0.5,
  animationStagger = 0.06,
  bounciness = 0.6,
  enableHover = true,
  pushDistance = 160,
  hoverScale = 1.06,
  borderWidth = 5,
  borderColor = '#ffffff',
  radius = 25,
  shadow = true,
  transformStyles,
  onCardClick,
}: BounceCardsProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const wakeRef = useRef<(() => void) | null>(null);
  const clickRef = useRef(onCardClick);

  const cards = images.map((image) => (typeof image === 'string' ? { src: image, alt: '' } : image));
  const middle = (cards.length - 1) / 2;
  const reach = Math.max(1, middle);
  const slots = cards.map((_, index) => {
    const custom = transformStyles ? parseTransform(transformStyles[index]) : null;
    if (custom) return custom;
    const offset = index - middle;
    return {
      x: offset * spread,
      y: arc * (offset / reach) ** 2,
      rotate: rotation * PATTERN[index % PATTERN.length],
    };
  });

  const settings = {
    slots,
    cardSize: Math.max(10, cardSize),
    delay: Math.max(0, animationDelay),
    stagger: Math.max(0, animationStagger),
    bounciness: clamp(bounciness, 0, 1),
    enableHover,
    pushDistance,
    hoverScale: clamp(hoverScale, 0.5, 2),
    clickable: typeof onCardClick === 'function',
  };
  const settingsRef = useRef(settings);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const bodies: Body[] = [];
    const state = { hovered: -1, time: 0, layer: -1 };
    let raf = 0;
    let last = 0;
    let alive = true;

    const bodyAt = (index: number) => {
      if (!bodies[index]) {
        const slot = settingsRef.current.slots[index] ?? { x: 0, y: 0, rotate: 0 };
        bodies[index] = {
          ...slot,
          scale: reduceMotion ? 1 : 0,
          vx: 0,
          vy: 0,
          vr: 0,
          vs: 0,
          born: state.time,
        };
      }
      return bodies[index];
    };

    const step = (value: number, velocity: number, target: number, stiffness: number, damping: number, dt: number) => {
      const next = velocity + ((target - value) * stiffness - velocity * damping) * dt;
      return [value + next * dt, next] as const;
    };

    const frame = (now: number) => {
      raf = 0;
      if (!alive) return;
      const current = settingsRef.current;
      const dt = Math.min(1 / 30, Math.max(1 / 240, (now - last) / 1000));
      last = now;
      state.time += dt;

      const hovered = current.enableHover ? state.hovered : -1;
      const popStiffness = 170;
      const popDamping = 2 * (1 - 0.85 * current.bounciness) * Math.sqrt(popStiffness);
      const moveStiffness = 210;
      const moveDamping = 2 * (reduceMotion ? 1 : 0.72) * Math.sqrt(moveStiffness);
      const substeps = Math.ceil(dt / (1 / 240));
      const h = dt / substeps;
      let moving = 0;

      for (let index = 0; index < current.slots.length; index += 1) {
        const element = cardRefs.current[index];
        if (!element) continue;
        const card = bodyAt(index);
        const slot = current.slots[index];
        const appeared = reduceMotion || state.time - card.born >= current.delay + index * current.stagger;
        let targetX = slot.x;
        let targetY = slot.y;
        let targetRotate = slot.rotate;
        const targetScale = appeared ? 1 : 0;

        if (hovered >= 0 && appeared) {
          if (index === hovered) {
            targetY = slot.y - current.cardSize * 0.04;
            targetRotate = 0;
          } else {
            targetX = slot.x + Math.sign(index - hovered) * current.pushDistance;
          }
        }

        for (let substep = 0; substep < substeps; substep += 1) {
          [card.x, card.vx] = step(card.x, card.vx, targetX, moveStiffness, moveDamping, h);
          [card.y, card.vy] = step(card.y, card.vy, targetY, moveStiffness, moveDamping, h);
          [card.rotate, card.vr] = step(card.rotate, card.vr, targetRotate, moveStiffness, moveDamping, h);
          if (reduceMotion) {
            card.scale = targetScale;
            card.vs = 0;
          } else {
            [card.scale, card.vs] = step(card.scale, card.vs, targetScale, popStiffness, popDamping, h);
          }
        }

        moving += Math.abs(card.vx) + Math.abs(card.vy) + Math.abs(card.vr) + Math.abs(card.vs) * 100 +
          Math.abs(targetX - card.x) + Math.abs(targetY - card.y) + Math.abs(targetRotate - card.rotate) +
          Math.abs(targetScale - card.scale) * 100 + (appeared ? 0 : 1);
        element.style.transform = `translate(-50%, -50%) translate3d(${card.x.toFixed(2)}px, ${card.y.toFixed(2)}px, 0) rotate(${card.rotate.toFixed(3)}deg) scale(${Math.max(0, card.scale).toFixed(4)})`;
      }

      if (state.layer !== hovered) {
        state.layer = hovered;
        cardRefs.current.forEach((element, index) => {
          if (!element) return;
          element.style.zIndex = index === hovered ? String(current.slots.length + 1) : String(index + 1);
          element.toggleAttribute('data-active', index === hovered);
        });
      }
      if (moving > 0.02) raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      if (raf || !alive) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    wakeRef.current = wake;

    const pick = (event: PointerEvent) => {
      const current = settingsRef.current;
      const rect = root.getBoundingClientRect();
      const px = event.clientX - rect.left - rect.width / 2;
      const py = event.clientY - rect.top - rect.height / 2;
      let best = -1;
      let distance = Infinity;
      current.slots.forEach((slot, index) => {
        const gap = Math.abs(px - slot.x);
        if (gap < distance) { distance = gap; best = index; }
      });
      if (best < 0) return -1;
      const slot = current.slots[best];
      const half = current.cardSize / 2;
      if (Math.abs(py - slot.y) > half + 12 || distance > half + 12) return -1;
      if (state.hovered >= 0 && state.hovered !== best) {
        const hoveredSlot = current.slots[state.hovered];
        if (hoveredSlot && Math.abs(px - hoveredSlot.x) - distance < 6) return state.hovered;
      }
      return best;
    };

    const onMove = (event: PointerEvent) => {
      const next = pick(event);
      if (next !== state.hovered) { state.hovered = next; wake(); }
    };
    const onLeave = () => {
      if (state.hovered !== -1) { state.hovered = -1; wake(); }
    };
    const onClick = (event: MouseEvent) => {
      const index = pick(event as unknown as PointerEvent);
      if (index < 0) return;
      if (bodies[index] && !reduceMotion) bodies[index].vs -= 2.2;
      wake();
      clickRef.current?.(index);
    };
    const onFocus = (event: FocusEvent) => {
      const index = cardRefs.current.indexOf(event.target as HTMLDivElement);
      if (index >= 0) { state.hovered = index; wake(); }
    };
    const onKey = (event: KeyboardEvent) => {
      if ((event.key !== 'Enter' && event.key !== ' ') || !settingsRef.current.clickable) return;
      const index = cardRefs.current.indexOf(event.target as HTMLDivElement);
      if (index < 0) return;
      event.preventDefault();
      if (bodies[index] && !reduceMotion) bodies[index].vs -= 2.2;
      wake();
      clickRef.current?.(index);
    };

    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerdown', onMove);
    root.addEventListener('pointerleave', onLeave);
    root.addEventListener('click', onClick);
    root.addEventListener('focusin', onFocus);
    root.addEventListener('focusout', onLeave);
    root.addEventListener('keydown', onKey);
    wake();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      wakeRef.current = null;
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerdown', onMove);
      root.removeEventListener('pointerleave', onLeave);
      root.removeEventListener('click', onClick);
      root.removeEventListener('focusin', onFocus);
      root.removeEventListener('focusout', onLeave);
      root.removeEventListener('keydown', onKey);
    };
  }, []);

  useEffect(() => {
    settingsRef.current = settings;
    clickRef.current = onCardClick;
    wakeRef.current?.();
  });

  const cardStyle = {
    '--bounce-cards-size': `${Math.max(10, cardSize)}px`,
    '--bounce-cards-border': `${Math.max(0, borderWidth)}px`,
    '--bounce-cards-border-color': borderColor,
    '--bounce-cards-radius': `${Math.max(0, radius)}px`,
    '--bounce-cards-shadow': shadow ? '0 1px 2px rgba(0,0,0,.12), 0 10px 28px -6px rgba(0,0,0,.32)' : 'none',
    '--bounce-cards-shadow-active': shadow ? '0 2px 4px rgba(0,0,0,.14), 0 22px 44px -10px rgba(0,0,0,.42)' : 'none',
    ...style,
  } as CSSProperties;

  return (
    <div
      ref={rootRef}
      className={`bounce-cards${className ? ` ${className}` : ''}`}
      style={{ width: containerWidth, height: containerHeight, ...cardStyle }}
    >
      {cards.map((card, index) => (
        <div
          key={`${card.src}-${index}`}
          ref={(element) => { cardRefs.current[index] = element; }}
          className={`bounce-cards__card${onCardClick ? ' bounce-cards__card--clickable' : ''}`}
          style={{ zIndex: index + 1 }}
          {...(onCardClick ? { role: 'button' as const, tabIndex: 0, 'aria-label': card.alt || `Photo ${index + 1}` } : {})}
        >
          {card.src && <img src={card.src} alt={card.alt ?? ''} draggable={false} loading="lazy" decoding="async" />}
        </div>
      ))}
    </div>
  );
}

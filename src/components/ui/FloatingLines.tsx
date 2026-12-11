import { useEffect, useRef, type RefObject } from 'react';

type CursorPosition = { x: number; y: number } | null;

interface FloatingLinesProps {
  className?: string;
  cursorRef: RefObject<CursorPosition>;
}

const LINE_COUNT = 18;
const SAMPLE_COUNT = 48;

export function FloatingLines({ className = '', cursorRef }: FloatingLinesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return undefined;

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionPreference.matches;
    let isVisible = true;
    let frameId = 0;
    let width = 0;
    let height = 0;
    let time = 0;
    let previousFrame = 0;

    const draw = (timestamp: number) => {
      frameId = 0;
      if (!reducedMotion && previousFrame) {
        time += Math.min(timestamp - previousFrame, 50) * 0.00055;
      }
      previousFrame = timestamp;

      context.clearRect(0, 0, width, height);
      const gradient = context.createLinearGradient(0, 0, width, 0);
      gradient.addColorStop(0, 'rgba(255, 79, 135, 0.12)');
      gradient.addColorStop(0.38, 'rgba(165, 42, 72, 0.38)');
      gradient.addColorStop(0.68, 'rgba(255, 79, 135, 0.58)');
      gradient.addColorStop(1, 'rgba(255, 79, 135, 0.15)');

      const cursor = cursorRef.current;
      const cursorX = cursor ? cursor.x * width : 0;
      const cursorY = cursor ? cursor.y * height : 0;
      const amplitude = Math.min(height * 0.075, 24);

      for (let line = 0; line < LINE_COUNT; line += 1) {
        const progress = line / (LINE_COUNT - 1);
        const baseline = height * (0.12 + progress * 0.76);
        const points: Array<[number, number]> = [];

        for (let sample = 0; sample <= SAMPLE_COUNT; sample += 1) {
          const x = (sample / SAMPLE_COUNT) * width;
          const normalizedX = sample / SAMPLE_COUNT;
          const wave =
            Math.sin(normalizedX * 6.2 + time + line * 0.43) * amplitude +
            Math.sin(normalizedX * 3.4 - time * 0.68 + line * 0.31) * amplitude * 0.42;
          const cursorPull = cursor
            ? Math.exp(-(((x - cursorX) / Math.max(width * 0.24, 1)) ** 2)) *
              (cursorY - baseline) *
              0.12
            : 0;
          points.push([x, baseline + wave + cursorPull]);
        }

        context.beginPath();
        context.moveTo(points[0][0], points[0][1]);
        for (let point = 1; point < points.length - 1; point += 1) {
          const [x, y] = points[point];
          const [nextX, nextY] = points[point + 1];
          context.quadraticCurveTo(x, y, (x + nextX) / 2, (y + nextY) / 2);
        }
        const lastPoint = points[points.length - 1];
        context.lineTo(lastPoint[0], lastPoint[1]);
        context.strokeStyle = gradient;
        context.globalAlpha = 0.52 + Math.sin(line * 0.7) * 0.12;
        context.lineWidth = line % 5 === 2 ? 1.5 : 0.85;
        context.shadowColor = '#FF4F87';
        context.shadowBlur = line % 5 === 2 ? 9 : 0;
        context.stroke();
      }

      context.globalAlpha = 1;
      context.shadowBlur = 0;
      if (cursor) {
        const glow = context.createRadialGradient(cursorX, cursorY, 0, cursorX, cursorY, 150);
        glow.addColorStop(0, 'rgba(255, 79, 135, 0.1)');
        glow.addColorStop(1, 'rgba(255, 79, 135, 0)');
        context.fillStyle = glow;
        context.fillRect(0, 0, width, height);
      }

      if (isVisible && !reducedMotion) {
        frameId = window.requestAnimationFrame(draw);
      }
    };

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = bounds.width;
      height = bounds.height;
      canvas.width = Math.max(1, Math.round(width * pixelRatio));
      canvas.height = Math.max(1, Math.round(height * pixelRatio));
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      if (reducedMotion) draw(performance.now());
    };

    const startAnimation = () => {
      if (isVisible && !reducedMotion && !frameId) {
        frameId = window.requestAnimationFrame(draw);
      }
    };
    const updateMotionPreference = () => {
      reducedMotion = motionPreference.matches;
      previousFrame = 0;
      if (reducedMotion) {
        window.cancelAnimationFrame(frameId);
        frameId = 0;
        draw(performance.now());
      } else {
        startAnimation();
      }
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible) startAnimation();
      else {
        window.cancelAnimationFrame(frameId);
        frameId = 0;
      }
    });
    visibilityObserver.observe(canvas);
    motionPreference.addEventListener('change', updateMotionPreference);
    resize();
    startAnimation();

    return () => {
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      motionPreference.removeEventListener('change', updateMotionPreference);
    };
  }, [cursorRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}

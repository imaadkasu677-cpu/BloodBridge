import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import './ShaderCard.css';

export interface ShaderCardProps {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
}

const VERTEX_SHADER = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  varying vec2 v_uv;
  uniform float u_time;
  uniform vec2 u_resolution;
  uniform vec2 u_mouse;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float val = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 4; i++) {
      val += amp * noise(p);
      p = p * 2.02 + vec2(1.7, 9.2);
      amp *= 0.5;
    }
    return val;
  }

  void main() {
    vec2 uv = v_uv;
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);
    vec2 p = vec2((uv.x - 0.5) * aspect, uv.y);

    // Subtle cursor attraction
    float mx = (u_mouse.x - 0.5) * 0.28;
    p.x -= mx * (1.0 - uv.y * 0.5);

    // Rising upward flame coordinates
    float t = u_time * 1.15;
    float n1 = fbm(vec2(p.x * 2.6, p.y * 2.1 - t));
    float n2 = fbm(vec2(p.x * 4.8 + n1 * 0.65, p.y * 3.8 - t * 1.45));
    float turbulence = mix(n1, n2, 0.55);

    // Flame silhouette rising from bottom & glowing behind card edges
    float radial = 1.0 - smoothstep(0.1, 0.95, abs(p.x) / max(0.55 * aspect, 0.65));
    float verticalFade = smoothstep(0.0, 0.2, uv.y) * (1.0 - smoothstep(0.28, 1.02, uv.y - turbulence * 0.42));
    float edgeAura = smoothstep(0.25, 0.95, turbulence) * (0.45 + 0.55 * (1.0 - uv.y));
    float flame = clamp(verticalFade * radial * (0.85 + turbulence * 1.15) + edgeAura * 0.35, 0.0, 1.0);

    // BloodBridge charcoal + burgundy + rose + ember core palette
    vec3 bg = vec3(0.063, 0.063, 0.078);       // #101014
    vec3 burgundy = vec3(0.545, 0.118, 0.247); // #8B1E3F
    vec3 rose = vec3(0.851, 0.310, 0.439);     // #D94F70
    vec3 ember = vec3(0.980, 0.870, 0.910);    // luminous highlight

    vec3 col = mix(bg, burgundy, smoothstep(0.08, 0.48, flame));
    col = mix(col, rose, smoothstep(0.42, 0.78, flame));
    col = mix(col, ember, smoothstep(0.76, 1.0, flame) * 0.75);

    gl_FragColor = vec4(col, clamp(flame * 1.15, 0.0, 0.96));
  }
`;

/**
 * Dark-luxe content card with a real-time WebGL GLSL luminous burgundy/rose
 * flame shader rising behind it (with CSS fallback for non-WebGL environments).
 */
export function ShaderCard({
  children,
  className = '',
  innerClassName = '',
}: ShaderCardProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5 });
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null);
  const [webglActive, setWebglActive] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return undefined;
    if (typeof WebGLRenderingContext === 'undefined') return undefined;

    let gl: WebGLRenderingContext | null = null;
    try {
      gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false });
    } catch {
      gl = null;
    }
    if (!gl) return undefined;

    const compileShader = (type: number, source: string): WebGLShader | null => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return undefined;

    const program = gl.createProgram();
    if (!program) return undefined;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return undefined;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const posLoc = gl.getAttribLocation(program, 'a_position');
    const timeLoc = gl.getUniformLocation(program, 'u_time');
    const resLoc = gl.getUniformLocation(program, 'u_resolution');
    const mouseLoc = gl.getUniformLocation(program, 'u_mouse');

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(container.clientWidth * dpr));
      const h = Math.max(1, Math.floor(container.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl?.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(container);

    let rafId = 0;
    const start = performance.now();
    const markActiveId = window.requestAnimationFrame(() => setWebglActive(true));

    const render = (now: number) => {
      if (!gl) return;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);

      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      if (timeLoc) gl.uniform1f(timeLoc, (now - start) / 1000);
      if (resLoc) gl.uniform2f(resLoc, canvas.width, canvas.height);
      if (mouseLoc) gl.uniform2f(mouseLoc, mouseRef.current.x, mouseRef.current.y);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(markActiveId);
      window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      if (buffer) gl?.deleteBuffer(buffer);
      gl?.deleteProgram(program);
      gl?.deleteShader(vs);
      gl?.deleteShader(fs);
    };
  }, []);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / Math.max(rect.width, 1);
    const ry = (e.clientY - rect.top) / Math.max(rect.height, 1);
    mouseRef.current = { x: rx, y: 1 - ry };
    setPointer({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        mouseRef.current = { x: 0.5, y: 0.5 };
        setPointer(null);
      }}
      className={`bb-shader-card-shell group relative overflow-visible rounded-2xl p-[2px] transition-shadow duration-300 ${className}`}
    >
      {/* Luminous rising flame aura extending visibly behind and around the card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-3 -z-0 overflow-hidden rounded-3xl opacity-90 blur-xl"
      >
        <div className="bb-shader-flame absolute -bottom-10 left-1/2 h-64 w-[115%] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_bottom,rgba(217,79,112,0.72)_0%,rgba(139,30,63,0.62)_48%,transparent_76%)]" />
      </div>

      {/* Real-time WebGL GLSL Flame Shader + CSS fallback layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl bg-[#18181D]"
      >
        <canvas
          ref={canvasRef}
          className={`h-full w-full transition-opacity duration-500 ${
            webglActive ? 'opacity-100' : 'opacity-0'
          }`}
        />
        {!webglActive && (
          <>
            <div className="bb-shader-flame absolute -bottom-14 left-1/2 h-72 w-[125%] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_bottom,rgba(217,79,112,0.65)_0%,rgba(139,30,63,0.48)_45%,transparent_74%)] blur-2xl" />
            <div className="bb-shader-ember absolute -bottom-8 left-1/4 h-44 w-56 rounded-full bg-[radial-gradient(circle,rgba(245,233,237,0.28)_0%,rgba(217,79,112,0.38)_45%,transparent_72%)] blur-2xl" />
          </>
        )}
        {pointer && (
          <div
            className="absolute inset-0 transition-opacity duration-200"
            style={{
              background: `radial-gradient(260px circle at ${pointer.x}px ${pointer.y}px, rgba(217, 79, 112, 0.25), transparent 72%)`,
            }}
          />
        )}
      </div>

      {/* Luminous border ring */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-2xl border border-[#D94F70]/45 transition-colors duration-300 group-hover:border-[#D94F70]/80"
      />

      {/* Translucent charcoal card surface letting the rising flame shader glow through */}
      <div
        className={`relative z-10 rounded-[14px] bg-[#18181D]/68 backdrop-blur-md ${innerClassName}`}
      >
        {children}
      </div>
    </div>
  );
}

export default ShaderCard;

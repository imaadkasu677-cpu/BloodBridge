import { useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface VesselParticle {
  pathId: string;
  dur: string;
  begin: string;
  radius: number;
  staticCx: number;
  staticCy: number;
}

/**
 * Clean, stylized human circulation illustration for the BloodBridge hero card.
 * Shows a simplified body silhouette, branching vessels, a softly pulsing chest heart,
 * and glowing blood cells traveling along the vessel paths (respecting prefers-reduced-motion).
 */
export function HumanCirculationCard() {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const prefersReducedMotion = Boolean(useReducedMotion());

  const paths = {
    head: `bb-vessel-head-${uid}`,
    leftArm: `bb-vessel-larm-${uid}`,
    rightArm: `bb-vessel-rarm-${uid}`,
    leftLeg: `bb-vessel-lleg-${uid}`,
    rightLeg: `bb-vessel-rleg-${uid}`,
  };

  const vesselDefs = [
    {
      id: paths.head,
      d: 'M165 126 C164 108 161 94 160 76 C160 66 154 58 158 50 C162 45 168 50 165 60',
    },
    {
      id: paths.leftArm,
      d: 'M162 128 C144 124 126 122 112 128 C100 135 90 162 80 194 C76 206 72 216 69 224',
    },
    {
      id: paths.rightArm,
      d: 'M167 128 C184 124 198 123 210 130 C222 137 231 163 240 194 C244 206 248 216 251 224',
    },
    {
      id: paths.leftLeg,
      d: 'M163 132 C161 164 159 194 155 218 C148 248 142 284 138 332',
    },
    {
      id: paths.rightLeg,
      d: 'M166 132 C167 164 169 194 172 218 C177 248 181 284 184 332',
    },
  ];

  const particles: VesselParticle[] = [
    { pathId: paths.head, dur: '2.6s', begin: '0s', radius: 3.2, staticCx: 161, staticCy: 82 },
    { pathId: paths.head, dur: '2.6s', begin: '1.3s', radius: 2.6, staticCx: 160, staticCy: 58 },
    { pathId: paths.leftArm, dur: '3.1s', begin: '0.2s', radius: 3.3, staticCx: 105, staticCy: 136 },
    { pathId: paths.leftArm, dur: '3.1s', begin: '1.75s', radius: 2.7, staticCx: 82, staticCy: 188 },
    { pathId: paths.rightArm, dur: '3.1s', begin: '0.5s', radius: 3.3, staticCx: 216, staticCy: 138 },
    { pathId: paths.rightArm, dur: '3.1s', begin: '2.05s', radius: 2.7, staticCx: 238, staticCy: 188 },
    { pathId: paths.leftLeg, dur: '3.5s', begin: '0.1s', radius: 3.4, staticCx: 154, staticCy: 222 },
    { pathId: paths.leftLeg, dur: '3.5s', begin: '1.85s', radius: 2.7, staticCx: 143, staticCy: 288 },
    { pathId: paths.rightLeg, dur: '3.5s', begin: '0.8s', radius: 3.4, staticCx: 173, staticCy: 222 },
    { pathId: paths.rightLeg, dur: '3.5s', begin: '2.55s', radius: 2.7, staticCx: 180, staticCy: 288 },
  ];

  const heartGradId = `bb-heart-grad-${uid}`;
  const bodyGradId = `bb-body-grad-${uid}`;
  const glowFilterId = `bb-cell-glow-${uid}`;

  return (
    <motion.div
      role="region"
      aria-label="Human blood circulation illustration"
      data-component="human-circulation-card"
      animate={prefersReducedMotion ? undefined : { y: [0, -6, 0] }}
      transition={prefersReducedMotion ? undefined : { duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      className="relative overflow-hidden rounded-3xl border border-[#FF4F87]/35 bg-gradient-to-br from-[#102B30]/95 via-[#10343A]/95 to-[#071C20]/98 p-5 shadow-[0_28px_70px_-18px_rgba(255,79,135,0.35),0_16px_40px_-12px_rgba(0,0,0,0.75)] backdrop-blur-xl sm:p-6"
    >
      {/* Subtle top rose rim light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#FF82A9]/80 to-transparent"
      />

      {/* Ambient chest & backdrop glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[42%] left-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,75,114,0.24)_0%,rgba(255,79,135,0.18)_48%,transparent_72%)] blur-2xl"
      />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between border-b border-[#285057]/70 pb-3.5">
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-[#FF82A9] uppercase">
            Circulation in Motion
          </p>
          <h2 className="text-sm font-bold text-[#F1F5F9]">
            Human Vascular Flow
          </h2>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF4F87]/40 bg-[#FF4F87]/30 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-[#F1F5F9] uppercase">
          <span
            className={`h-1.5 w-1.5 rounded-full bg-[#FF4F87] ${
              prefersReducedMotion ? '' : 'animate-pulse'
            }`}
            aria-hidden="true"
          />
          Live Flow
        </span>
      </div>

      {/* Centered Human Silhouette & Branching Vessels */}
      <div className="relative z-10 mt-3 flex items-center justify-center">
        <svg
          viewBox="0 0 320 356"
          className="h-auto w-full max-w-[260px] sm:max-w-[295px] lg:max-w-[310px]"
          role="img"
          aria-label="Simplified human silhouette showing a softly pulsing heart and glowing blood cells flowing through branching vessels"
        >
          <defs>
            <linearGradient id={bodyGradId} x1="160" y1="18" x2="160" y2="345" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#102B30" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#102B30" stopOpacity="0.96" />
              <stop offset="100%" stopColor="#10343A" stopOpacity="0.98" />
            </linearGradient>

            <linearGradient id={heartGradId} x1="154" y1="114" x2="174" y2="142" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FF82A9" />
              <stop offset="55%" stopColor="#FF4F87" />
              <stop offset="100%" stopColor="#FF4F87" />
            </linearGradient>

            <filter id={glowFilterId} x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="2.8" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Clean Simplified Human Body Silhouette */}
          <path
            d="M160 22
               C175 22 186 34 186 50
               C186 64 177 75 168 78
               L168 90
               C194 94 218 104 228 122
               L258 216
               C261 225 256 234 248 236
               C240 238 233 232 230 224
               L206 146
               L200 146
               L196 206
               L202 328
               C203 338 195 345 186 345
               C177 345 170 338 169 328
               L163 236
               L157 236
               L151 328
               C150 338 143 345 134 345
               C125 345 117 338 118 328
               L124 206
               L120 146
               L114 146
               L90 224
               C87 232 80 238 72 236
               C64 234 59 225 62 216
               L92 122
               C102 104 126 94 152 90
               L152 78
               C143 75 134 64 134 50
               C134 34 145 22 160 22 Z"
            fill={`url(#${bodyGradId})`}
            stroke="#FF82A9"
            strokeOpacity="0.38"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />

          {/* Subtle Branching Vessels */}
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {vesselDefs.map((v) => (
              <g key={v.id}>
                <path
                  d={v.d}
                  stroke="#FF4F87"
                  strokeOpacity="0.6"
                  strokeWidth="3.4"
                />
                <path
                  id={v.id}
                  d={v.d}
                  stroke="#FF82A9"
                  strokeOpacity="0.48"
                  strokeWidth="1.25"
                />
              </g>
            ))}

            {/* Delicate secondary micro-branches */}
            <path
              d="M159 162 C148 166 140 172 134 179 M168 166 C178 170 185 176 190 183 M112 128 C105 142 100 150 94 156 M210 130 C217 144 222 152 227 158"
              stroke="#FF82A9"
              strokeOpacity="0.28"
              strokeWidth="1"
            />
          </g>

          {/* Traveling Glowing Red Blood Cells */}
          <g filter={`url(#${glowFilterId})`}>
            {particles.map((p, idx) =>
              prefersReducedMotion ? (
                <circle
                  key={`${p.pathId}-static-${idx}`}
                  cx={p.staticCx}
                  cy={p.staticCy}
                  r={p.radius}
                  fill="#FF4F87"
                  opacity="0.88"
                />
              ) : (
                <circle
                  key={`${p.pathId}-${idx}`}
                  r={p.radius}
                  fill="#FF4F87"
                  opacity="0.94"
                >
                  <animateMotion
                    dur={p.dur}
                    begin={p.begin}
                    repeatCount="indefinite"
                    rotate="auto"
                  >
                    <mpath href={`#${p.pathId}`} />
                  </animateMotion>
                </circle>
              ),
            )}
          </g>

          {/* Dual Expanding Pulse Waves from Chest Heart */}
          {!prefersReducedMotion && (
            <>
              <motion.circle
                cx="164"
                cy="128"
                r="11"
                fill="none"
                stroke="#FF82A9"
                strokeWidth="1.4"
                initial={{ scale: 0.7, opacity: 0.75 }}
                animate={{ scale: [0.7, 2.45], opacity: [0.7, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
                style={{ transformOrigin: '164px 128px' }}
              />
              <motion.circle
                cx="164"
                cy="128"
                r="11"
                fill="none"
                stroke="#FF4F87"
                strokeWidth="1.2"
                initial={{ scale: 0.7, opacity: 0.6 }}
                animate={{ scale: [0.7, 2.8], opacity: [0.55, 0] }}
                transition={{ duration: 1.8, delay: 0.45, repeat: Infinity, ease: 'easeOut' }}
                style={{ transformOrigin: '164px 128px' }}
              />
            </>
          )}

          {/* Softly Pulsing Heart at the Chest */}
          <motion.g
            animate={
              prefersReducedMotion
                ? undefined
                : { scale: [1, 1.14, 1.03, 1.2, 1] }
            }
            transition={
              prefersReducedMotion
                ? undefined
                : { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }
            }
            style={{ transformOrigin: '164px 128px' }}
            filter={`url(#${glowFilterId})`}
          >
            <path
              d="M164 139
                 C164 139 151 130.8 151 122.4
                 C151 118.2 154.3 115 158.4 115
                 C160.9 115 163 116.3 164 118.2
                 C165 116.3 167.1 115 169.6 115
                 C173.7 115 177 118.2 177 122.4
                 C177 130.8 164 139 164 139 Z"
              fill={`url(#${heartGradId})`}
              stroke="#F1F5F9"
              strokeOpacity="0.75"
              strokeWidth="0.9"
            />
          </motion.g>
        </svg>
      </div>

      {/* Caption Footer */}
      <div className="relative z-10 mt-2 flex items-center justify-between gap-2 border-t border-[#285057]/70 pt-3 text-xs">
        <span className="font-medium text-[#B4C8C9]">
          Donor-to-Recipient Circulation
        </span>
        <span className="font-semibold text-[#FF82A9]">Every Drop Connects</span>
      </div>
    </motion.div>
  );
}

export default HumanCirculationCard;

import { useId } from 'react';

interface BloodBridgeLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  showTagline?: boolean;
  tagline?: string;
  className?: string;
}

const ICON_SIZES = {
  sm: 'h-8 w-8',
  md: 'h-9 w-9',
  lg: 'h-11 w-11',
} as const;

export function BloodBridgeLogo({
  size = 'md',
  showText = true,
  showTagline = true,
  tagline = 'Connecting Donors. Saving Lives.',
  className = '',
}: BloodBridgeLogoProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const gradId = `bb-grad-${uid}`;
  const dropGradId = `bb-drop-${uid}`;

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <div
        className={`relative flex shrink-0 items-center justify-center rounded-xl border border-[#FF4F87]/35 bg-gradient-to-br from-[#102B30] to-[#10343A] shadow-md shadow-[#FF4F87]/25 ${ICON_SIZES[size]}`}
      >
        <svg
          viewBox="0 0 36 36"
          fill="none"
          className="h-[78%] w-[78%]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={gradId} x1="4" y1="6" x2="32" y2="28" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FF4F87" />
              <stop offset="100%" stopColor="#FF4F87" />
            </linearGradient>
            <linearGradient id={dropGradId} x1="18" y1="6" x2="18" y2="22" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FF4F87" />
              <stop offset="100%" stopColor="#FF4F87" />
            </linearGradient>
          </defs>
          {/* Bridge Arch */}
          <path
            d="M4.5 25.5C8.2 17.4 12.6 14 18 14C23.4 14 27.8 17.4 31.5 25.5"
            stroke={`url(#${gradId})`}
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          {/* Suspension Cables */}
          <path
            d="M10.5 25.5V18.8M25.5 25.5V18.8"
            stroke="#B4C8C9"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Bridge Deck */}
          <path
            d="M3.5 25.5H32.5"
            stroke="#F1F5F9"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Central Blood Drop */}
          <path
            d="M18 6.2C18 6.2 13 12 13 15.8C13 18.6 15.24 20.8 18 20.8C20.76 20.8 23 18.6 23 15.8C23 12 18 6.2 18 6.2Z"
            fill={`url(#${dropGradId})`}
            stroke="#F1F5F9"
            strokeWidth="1.35"
          />
          <path
            d="M16 15.9C16 17.1 16.85 18 17.9 18.25"
            stroke="#F1F5F9"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {showText && (
        <div className="min-w-0">
          <span className="block text-sm font-bold tracking-tight text-[#F1F5F9]">
            Blood<span className="text-[#FF4F87]">Bridge</span>
          </span>
          {showTagline && (
            <span className="block truncate text-[11px] font-medium text-[#B4C8C9]">
              {tagline}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

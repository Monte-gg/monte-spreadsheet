import React from 'react';

export function ExcelTasksIcon({ className = 'w-9 h-9' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="excelTasksGrad"
          x1="0"
          y1="0"
          x2="64"
          y2="64"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="15" fill="url(#excelTasksGrad)" />
      <rect
        x="13"
        y="14"
        width="38"
        height="36"
        rx="5"
        stroke="#FFFFFF"
        strokeOpacity="0.35"
        strokeWidth="2.2"
        fill="#FFFFFF"
        fillOpacity="0.1"
      />
      <line x1="13" y1="24" x2="51" y2="24" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="2" />
      <line x1="13" y1="36" x2="51" y2="36" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="2" />
      <line x1="26" y1="14" x2="26" y2="50" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="2" />
      <line x1="39" y1="14" x2="39" y2="50" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="2" />
      <path
        d="M20 33.5L28.5 42L45.5 23.5"
        stroke="#FFFFFF"
        strokeWidth="5.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function BrandLogo({
  size = 'md',
  subtitle = null,
  badge = null,
}) {
  const iconSize =
    size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const textSize =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <div className="inline-flex items-center gap-2.5">
      <ExcelTasksIcon className={`${iconSize} shrink-0 drop-shadow-sm`} />
      <div className="text-left">
        <div className="flex items-center gap-2">
          <span
            className={`font-bold tracking-tight leading-none ${textSize}`}
            style={{ color: 'var(--text)' }}
          >
            Excel Tasks
          </span>
          {badge}
        </div>
        {subtitle && (
          <p className="text-[11px] mt-0.5 leading-none" style={{ color: 'var(--muted)' }}>
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}

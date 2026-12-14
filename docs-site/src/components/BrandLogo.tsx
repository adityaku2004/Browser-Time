import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'md' }) => {
  const dimensions =
    size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-11 h-11' : 'w-8 h-8';

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`${dimensions} shrink-0`}
    >
      <rect width="64" height="64" rx="16" fill="#0B1221" />
      <rect
        x="1"
        y="1"
        width="62"
        height="62"
        rx="15"
        stroke="#38BDF8"
        strokeOpacity="0.35"
        strokeWidth="2"
      />
      <circle
        cx="32"
        cy="32"
        r="19"
        stroke="url(#ft-logo-ring)"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeDasharray="92 28"
      />
      <path
        d="M32 21V32L40 36.5"
        stroke="#22D3EE"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="32" r="3.2" fill="#38BDF8" />
      <defs>
        <linearGradient
          id="ft-logo-ring"
          x1="12"
          y1="12"
          x2="52"
          y2="52"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#38BDF8" />
          <stop offset="1" stopColor="#22D3EE" />
        </linearGradient>
      </defs>
    </svg>
  );
};

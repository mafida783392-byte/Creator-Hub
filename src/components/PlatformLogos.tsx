import React from 'react';
import { PlatformId } from '../types/creator';

export function CreatorHubLogo({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <div
      className={`${className} rounded-xl bg-brand-gradient p-[1px] shadow-[0_8px_24px_-6px_rgba(99,102,241,0.55)] shrink-0`}
      aria-hidden="true"
    >
      <div className="w-full h-full rounded-[11px] bg-[#0F172A] flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-brand-gradient opacity-20" />
        <svg viewBox="0 0 24 24" className="w-5 h-5 relative z-10" fill="none">
          <defs>
            <linearGradient id="creatorHubMark" x1="2" y1="4" x2="22" y2="20" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#818CF8" />
              <stop offset="100%" stopColor="#2DD4BF" />
            </linearGradient>
          </defs>
          <path
            d="M8.5 7.5L16.5 12L8.5 16.5V7.5Z"
            fill="url(#creatorHubMark)"
          />
          <path
            d="M4.5 6.5C3.5 8.1 3 10 3 12C3 14 3.5 15.9 4.5 17.5M19.5 6.5C20.5 8.1 21 10 21 12C21 14 20.5 15.9 19.5 17.5"
            stroke="url(#creatorHubMark)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}

export function YouTubeLogo({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#FF0033"
        d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814Z"
      />
      <path fill="#FFFFFF" d="M9.545 15.568V8.432L15.818 12l-6.273 3.568Z" />
    </svg>
  );
}

export function InstagramLogo({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="igGrad" cx="30%" cy="107%" r="150%">
          <stop offset="0%" stopColor="#fdf497" />
          <stop offset="5%" stopColor="#fdf497" />
          <stop offset="45%" stopColor="#fd5949" />
          <stop offset="60%" stopColor="#d6249f" />
          <stop offset="90%" stopColor="#285AEB" />
        </radialGradient>
      </defs>
      <rect width="24" height="24" rx="6" fill="url(#igGrad)" />
      <rect
        x="4.5"
        y="4.5"
        width="15"
        height="15"
        rx="4.2"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.75"
      />
      <circle cx="12" cy="12" r="3.6" fill="none" stroke="#FFFFFF" strokeWidth="1.75" />
      <circle cx="16.4" cy="7.6" r="1.05" fill="#FFFFFF" />
    </svg>
  );
}

export function FacebookLogo({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#1877F2" />
      <path
        fill="#FFFFFF"
        d="M15.12 12.78l.49-3.17h-3.04V7.55c0-.87.42-1.71 1.79-1.71h1.38V3.14s-1.26-.21-2.46-.21c-2.51 0-4.15 1.52-4.15 4.28v2.4H6.35v3.17h2.78v7.67a11.1 11.1 0 0 0 3.44 0v-7.67h2.55Z"
      />
    </svg>
  );
}

export function PlatformLogo({
  platformId,
  className = 'w-6 h-6',
}: {
  platformId: PlatformId;
  className?: string;
}) {
  if (platformId === 'youtube') return <YouTubeLogo className={className} />;
  if (platformId === 'instagram') return <InstagramLogo className={className} />;
  return <FacebookLogo className={className} />;
}

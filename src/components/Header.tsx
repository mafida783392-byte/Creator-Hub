import React from 'react';
import { Cloud, LogIn } from 'lucide-react';
import { User } from 'firebase/auth';
import { CreatorHubLogo } from './PlatformLogos';
import { NavTab } from '../types/creator';

interface HeaderProps {
  activeTab: NavTab;
  connectedCount: number;
  user: User | null;
  authBusy: boolean;
  onSignIn: () => void;
  onNavigateAccounts: () => void;
}

export function Header({
  activeTab,
  connectedCount,
  user,
  authBusy,
  onSignIn,
  onNavigateAccounts,
}: HeaderProps) {
  const sectionLabel: Record<NavTab, string> = {
    upload: 'Upload Studio',
    queue: 'Scheduled & History',
    accounts: 'Connected Accounts',
    settings: 'Preferences',
  };

  return (
    <header className="w-full border-b border-slate-800/70 bg-[#0B1120]/80 backdrop-blur-md">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <CreatorHubLogo className="w-10 h-10" />
          <div className="min-w-0">
            <h1 className="font-display text-lg sm:text-xl font-bold tracking-tight text-white leading-tight truncate">
              Creator Hub
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 leading-snug truncate">
              One upload. All platforms.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onNavigateAccounts}
            className="hidden sm:flex min-h-[40px] px-3 py-1.5 rounded-xl bg-[#1E293B]/80 border border-slate-700/70 hover:border-teal-400/50 transition-colors items-center gap-2 text-xs font-medium text-slate-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
            aria-label={`${connectedCount} of 3 platforms connected. View connected accounts`}
          >
            <span className="text-slate-400">{sectionLabel[activeTab]}</span>
            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>
            <span className="text-emerald-400 font-semibold font-mono-tabular">
              {connectedCount}/3 Live
            </span>
          </button>

          {user ? (
            <button
              type="button"
              onClick={onNavigateAccounts}
              className="min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/35 hover:border-emerald-400/60 transition-colors flex items-center gap-2 text-xs font-medium text-emerald-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              title={`Synced as ${user.email || user.displayName || 'Creator'}`}
            >
              <Cloud className="w-3.5 h-3.5 text-[#10B981]" />
              <span className="max-w-[90px] sm:max-w-[140px] truncate">
                {user.displayName?.split(' ')[0] || 'Synced'}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              disabled={authBusy}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-brand-gradient bg-brand-gradient-hover text-xs font-semibold text-white flex items-center gap-1.5 shadow-sm transition-all disabled:opacity-60 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{authBusy ? 'Signing in...' : 'Sign in'}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

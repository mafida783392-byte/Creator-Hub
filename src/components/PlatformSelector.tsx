import React from 'react';
import { Check, CheckCircle2, AlertCircle } from 'lucide-react';
import { PlatformAccount, PlatformId } from '../types/creator';
import { PlatformLogo } from './PlatformLogos';

interface PlatformSelectorProps {
  accounts: PlatformAccount[];
  onTogglePlatform: (platformId: PlatformId) => void;
  onManageAccounts: () => void;
}

export function PlatformSelector({
  accounts,
  onTogglePlatform,
  onManageAccounts,
}: PlatformSelectorProps) {
  const selectedCount = accounts.filter((a) => a.connected && a.selectedForUpload).length;

  return (
    <section aria-labelledby="platforms-heading" className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 id="platforms-heading" className="font-display text-sm font-semibold text-slate-200">
          Connected Platforms
        </h2>
        <span className="text-xs text-slate-400 font-mono-tabular">
          {selectedCount} selected
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
        {accounts.map((account) => {
          const isSelected = account.connected && account.selectedForUpload;
          return (
            <button
              key={account.id}
              type="button"
              onClick={() => {
                if (!account.connected) {
                  onManageAccounts();
                  return;
                }
                onTogglePlatform(account.id);
              }}
              aria-pressed={isSelected}
              className={`group relative flex flex-col items-start justify-between p-3 sm:p-4 rounded-2xl border text-left transition-all duration-150 min-h-[104px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                !account.connected
                  ? 'bg-[#1E293B]/35 border-slate-800/80 opacity-75 hover:border-slate-600'
                  : isSelected
                    ? 'bg-[#1E293B]/90 border-teal-400/55 shadow-[0_0_24px_-8px_rgba(20,184,166,0.5)]'
                    : 'bg-[#1E293B]/55 border-slate-700/60 hover:border-slate-500/80 opacity-80 hover:opacity-100'
              }`}
            >
              <div className="w-full flex items-start justify-between gap-2">
                <div className="w-9 h-9 rounded-xl bg-[#0F172A]/85 border border-slate-700/60 flex items-center justify-center shrink-0">
                  <PlatformLogo platformId={account.id} className="w-5 h-5" />
                </div>

                {account.connected && (
                  <span
                    className={`w-5 h-5 rounded-md flex items-center justify-center transition-colors shrink-0 ${
                      isSelected
                        ? 'bg-brand-gradient text-white shadow-sm'
                        : 'bg-slate-800/90 border border-slate-700 text-transparent'
                    }`}
                    aria-hidden="true"
                  >
                    <Check className="w-3.5 h-3.5 stroke-[2.75]" />
                  </span>
                )}
              </div>

              <div className="w-full mt-3 space-y-1 min-w-0">
                <p className="font-display text-xs sm:text-sm font-semibold text-white truncate">
                  {account.name}
                </p>

                {account.connected ? (
                  <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-500/12 border border-emerald-500/35 text-[10px] sm:text-[11px] font-medium text-[#10B981] shadow-[0_0_12px_-3px_rgba(16,185,129,0.5)] max-w-full">
                    <CheckCircle2 className="w-3 h-3 shrink-0" />
                    <span className="truncate">Connected</span>
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/30 text-[10px] sm:text-[11px] font-medium text-amber-300 max-w-full">
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    <span className="truncate">Reconnect</span>
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

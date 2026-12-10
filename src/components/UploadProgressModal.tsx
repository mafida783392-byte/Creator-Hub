import React from 'react';
import { CheckCircle2, Loader2, ArrowRight } from 'lucide-react';
import { PlatformId, UploadProgressState } from '../types/creator';
import { PlatformLogo } from './PlatformLogos';

interface UploadProgressModalProps {
  state: UploadProgressState;
  onClose: () => void;
  onViewHistory: () => void;
}

const PLATFORM_LABELS: Record<PlatformId, string> = {
  youtube: 'YouTube',
  instagram: 'Instagram',
  facebook: 'Facebook',
};

export function UploadProgressModal({
  state,
  onClose,
  onViewHistory,
}: UploadProgressModalProps) {
  if (!state.isOpen) return null;

  const entries = Object.values(state.platforms);
  const totalProgress =
    entries.length > 0
      ? Math.round(entries.reduce((sum, p) => sum + p.progress, 0) / entries.length)
      : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-progress-title"
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-[#0F172A] border border-slate-700/80 shadow-2xl p-5 sm:p-6 space-y-5">
        <div className="w-10 h-1.5 rounded-full bg-slate-700 mx-auto sm:hidden" aria-hidden="true" />

        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 id="upload-progress-title" className="font-display text-lg font-bold text-white">
              {state.completedAll ? 'Published to All Platforms' : 'Publishing Video...'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 truncate mt-0.5">
              {state.postTitle}
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-[#1E293B] border border-slate-700 text-xs font-semibold text-teal-300 font-mono-tabular shrink-0">
            {totalProgress}%
          </span>
        </div>

        {/* Overall Progress Bar */}
        <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-brand-gradient transition-all duration-300"
            style={{ width: `${totalProgress}%` }}
          />
        </div>

        {/* Per-platform progress rows */}
        <div className="space-y-3">
          {entries.map((item) => (
            <div
              key={item.platformId}
              className="rounded-xl bg-[#1E293B]/80 border border-slate-700/70 p-3.5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <PlatformLogo platformId={item.platformId} className="w-5 h-5 shrink-0" />
                  <span className="text-sm font-semibold text-white">
                    {PLATFORM_LABELS[item.platformId]}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-mono-tabular shrink-0">
                  {item.status === 'completed' ? (
                    <span className="inline-flex items-center gap-1 text-[#10B981] font-semibold">
                      <CheckCircle2 className="w-4 h-4" />
                      100%
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-slate-300">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-teal-300" />
                      {item.progress}%
                    </span>
                  )}
                </div>
              </div>

              <div className="w-full h-1.5 rounded-full bg-slate-900 overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    item.status === 'completed' ? 'bg-[#10B981]' : 'bg-brand-gradient'
                  }`}
                  style={{ width: `${item.progress}%` }}
                />
              </div>

              <p className="text-[11px] text-slate-400">{item.stageLabel}</p>
            </div>
          ))}
        </div>

        {state.completedAll && (
          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sm font-medium text-slate-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
            >
              Done
            </button>
            <button
              type="button"
              onClick={onViewHistory}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-brand-gradient bg-brand-gradient-hover text-sm font-semibold text-white flex items-center justify-center gap-1.5 shadow-md transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
            >
              <span>View History</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

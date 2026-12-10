import React from 'react';
import { Calendar, Clock, Send } from 'lucide-react';
import { PublishMode } from '../types/creator';
import { formatScheduleDateDisplay, formatScheduleTimeDisplay } from '../utils/formatters';

interface PublishPanelProps {
  mode: PublishMode;
  onChangeMode: (mode: PublishMode) => void;
  scheduledDate: string;
  onChangeDate: (date: string) => void;
  scheduledTime: string;
  onChangeTime: (time: string) => void;
  selectedPlatformNames: string[];
  onSubmit: () => void;
  isSubmitting: boolean;
}

export function PublishPanel({
  mode,
  onChangeMode,
  scheduledDate,
  onChangeDate,
  scheduledTime,
  onChangeTime,
  selectedPlatformNames,
  onSubmit,
  isSubmitting,
}: PublishPanelProps) {
  const platformSummary =
    selectedPlatformNames.length > 0
      ? selectedPlatformNames.join(', ')
      : 'No platforms selected';

  return (
    <section
      aria-labelledby="publishing-heading"
      className="rounded-2xl border border-slate-700/70 surface-card p-4 sm:p-5 space-y-4"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 id="publishing-heading" className="font-display text-sm font-semibold text-slate-200">
          Publishing Option
        </h2>
        <span className="text-xs text-slate-400 truncate max-w-[55%]">
          {platformSummary}
        </span>
      </div>

      {/* Segmented Toggle: Post Now vs Schedule */}
      <div
        role="tablist"
        aria-label="Publishing schedule option"
        className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#0F172A]/90 border border-slate-800"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'now'}
          onClick={() => onChangeMode('now')}
          className={`min-h-[44px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
            mode === 'now'
              ? 'bg-brand-gradient text-white shadow-[0_4px_16px_-4px_rgba(99,102,241,0.55)]'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Post Now
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'schedule'}
          onClick={() => onChangeMode('schedule')}
          className={`min-h-[44px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
            mode === 'schedule'
              ? 'bg-brand-gradient text-white shadow-[0_4px_16px_-4px_rgba(20,184,166,0.55)]'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Schedule
        </button>
      </div>

      {/* Side-by-side Date & Time pickers when Schedule is active */}
      {mode === 'schedule' && (
        <div className="grid grid-cols-2 gap-3 pt-1">
          <div className="space-y-1.5">
            <label htmlFor="schedule-date-input" className="text-xs font-medium text-slate-300 block">
              Date
            </label>
            <div className="relative">
              <Calendar
                className="w-4 h-4 text-teal-300 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="schedule-date-input"
                type="date"
                value={scheduledDate}
                onChange={(e) => onChangeDate(e.target.value)}
                className="w-full min-h-[46px] pl-9 pr-3 py-2 rounded-xl bg-[#0F172A]/85 border border-slate-700/80 text-xs sm:text-sm text-white font-mono-tabular focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-indigo-500/25"
              />
            </div>
            <p className="text-[11px] text-slate-400 pl-0.5">
              {formatScheduleDateDisplay(scheduledDate)}
            </p>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="schedule-time-input" className="text-xs font-medium text-slate-300 block">
              Time
            </label>
            <div className="relative">
              <Clock
                className="w-4 h-4 text-indigo-300 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="schedule-time-input"
                type="time"
                value={scheduledTime}
                onChange={(e) => onChangeTime(e.target.value)}
                className="w-full min-h-[46px] pl-9 pr-3 py-2 rounded-xl bg-[#0F172A]/85 border border-slate-700/80 text-xs sm:text-sm text-white font-mono-tabular focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-indigo-500/25"
              />
            </div>
            <p className="text-[11px] text-slate-400 pl-0.5">
              {formatScheduleTimeDisplay(scheduledTime)}
            </p>
          </div>
        </div>
      )}

      {/* Main CTA Button */}
      <button
        type="button"
        onClick={onSubmit}
        disabled={isSubmitting}
        className="w-full min-h-[50px] px-6 py-3 rounded-xl bg-brand-gradient bg-brand-gradient-hover text-sm sm:text-base font-display font-semibold text-white shadow-[0_10px_28px_-8px_rgba(99,102,241,0.65)] flex items-center justify-center gap-2.5 transition-all active:scale-[0.98] disabled:opacity-60 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
      >
        {mode === 'now' ? (
          <>
            <Send className="w-4 h-4" />
            <span>Publish to All</span>
          </>
        ) : (
          <>
            <Calendar className="w-4 h-4" />
            <span>Schedule for All</span>
          </>
        )}
      </button>
    </section>
  );
}

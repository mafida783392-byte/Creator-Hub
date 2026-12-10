import React, { useState } from 'react';
import { Bell, RotateCcw, Sliders, Sparkles, Check } from 'lucide-react';
import { CreatorSettings, PublishMode } from '../types/creator';

interface SettingsViewProps {
  settings: CreatorSettings;
  onUpdateSettings: (updated: CreatorSettings) => void;
  onApplyDefaultHashtags: () => void;
  onResetAllData: () => void;
}

export function SettingsView({
  settings,
  onUpdateSettings,
  onApplyDefaultHashtags,
  onResetAllData,
}: SettingsViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [appliedBanner, setAppliedBanner] = useState(false);

  const toggleBool = (key: 'autoOptimizeAspect' | 'includeWatermarkFree' | 'notifyOnPublish') => {
    onUpdateSettings({
      ...settings,
      [key]: !settings[key],
    });
  };

  const setDefaultMode = (mode: PublishMode) => {
    onUpdateSettings({
      ...settings,
      defaultPublishMode: mode,
    });
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h2 className="font-display text-lg sm:text-xl font-bold text-white">Settings</h2>
        <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
          Configure default upload behavior, stream formatting, and workspace storage.
        </p>
      </div>

      {/* Default Publishing Mode */}
      <div className="rounded-2xl border border-slate-700/75 surface-card p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-teal-300" />
          <h3 className="font-display text-sm sm:text-base font-semibold text-white">
            Default Publishing Mode
          </h3>
        </div>
        <p className="text-xs text-slate-400">
          Choose which tab opens by default when creating a new video upload.
        </p>
        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#0F172A] border border-slate-800 max-w-sm">
          <button
            type="button"
            onClick={() => setDefaultMode('now')}
            className={`min-h-[42px] px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
              settings.defaultPublishMode === 'now'
                ? 'bg-brand-gradient text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Post Now
          </button>
          <button
            type="button"
            onClick={() => setDefaultMode('schedule')}
            className={`min-h-[42px] px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
              settings.defaultPublishMode === 'schedule'
                ? 'bg-brand-gradient text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Schedule
          </button>
        </div>
      </div>

      {/* Stream & Notification Toggles */}
      <div className="rounded-2xl border border-slate-700/75 surface-card divide-y divide-slate-800/80">
        {[
          {
            key: 'autoOptimizeAspect' as const,
            title: 'Auto-optimize vertical framing (9:16)',
            desc: 'Automatically align aspect metadata for YouTube Shorts and Instagram Reels.',
            enabled: settings.autoOptimizeAspect,
          },
          {
            key: 'includeWatermarkFree' as const,
            title: 'Watermark-free master stream',
            desc: 'Send original clean encode to each connected platform API.',
            enabled: settings.includeWatermarkFree,
          },
          {
            key: 'notifyOnPublish' as const,
            title: 'Publish & schedule confirmations',
            desc: 'Show live toast confirmations when multi-platform uploads complete.',
            enabled: settings.notifyOnPublish,
            icon: Bell,
          },
        ].map((item) => (
          <div
            key={item.key}
            className="p-4 sm:p-5 flex items-center justify-between gap-4"
          >
            <div className="space-y-0.5 min-w-0">
              <p className="text-sm font-medium text-white">{item.title}</p>
              <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={item.enabled}
              aria-label={item.title}
              onClick={() => toggleBool(item.key)}
              className={`relative w-12 h-7 rounded-full transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                item.enabled ? 'bg-brand-gradient' : 'bg-slate-700'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-150 ${
                  item.enabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        ))}
      </div>

      {/* Default Hashtags Preset */}
      <div className="rounded-2xl border border-slate-700/75 surface-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-300" />
            <h3 className="font-display text-sm font-semibold text-white">
              Starter Hashtag Pack
            </h3>
          </div>
          <p className="text-xs text-teal-300/90">
            {settings.defaultHashtags.join(' · ')}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            onApplyDefaultHashtags();
            setAppliedBanner(true);
            window.setTimeout(() => setAppliedBanner(false), 2000);
          }}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 shrink-0"
        >
          {appliedBanner ? (
            <>
              <Check className="w-4 h-4 text-emerald-400" />
              <span>Applied to Draft</span>
            </>
          ) : (
            <span>Apply to Current Draft</span>
          )}
        </button>
      </div>

      {/* Local Storage Reset */}
      <div className="rounded-2xl border border-slate-800 bg-[#0F172A]/80 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="space-y-0.5">
          <h3 className="font-display text-sm font-semibold text-white">
            Reset Local Prototype Data
          </h3>
          <p className="text-xs text-slate-400">
            Restore sample scheduled posts, connected accounts, and default studio settings.
          </p>
        </div>

        {confirmReset ? (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-800 text-xs font-medium text-slate-200"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirmReset(false);
                onResetAllData();
              }}
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white"
            >
              Confirm Reset
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-800/80 hover:bg-rose-500/15 border border-slate-700 hover:border-rose-500/40 text-xs font-medium text-slate-300 hover:text-rose-200 inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo Data</span>
          </button>
        )}
      </div>
    </div>
  );
}

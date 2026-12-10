import React, { useState } from 'react';
import { Calendar, Clock, Save, X } from 'lucide-react';
import { CreatorPost, PlatformId } from '../types/creator';
import { PlatformLogo } from './PlatformLogos';
import { formatScheduleDateDisplay, formatScheduleTimeDisplay } from '../utils/formatters';

interface EditScheduledModalProps {
  post: CreatorPost | null;
  onClose: () => void;
  onSave: (updated: CreatorPost) => void;
}

const ALL_PLATFORMS: Array<{ id: PlatformId; label: string }> = [
  { id: 'youtube', label: 'YouTube' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'facebook', label: 'Facebook' },
];

export function EditScheduledModal({ post, onClose, onSave }: EditScheduledModalProps) {
  const [title, setTitle] = useState(post?.title ?? '');
  const [description, setDescription] = useState(post?.description ?? '');
  const [scheduledDate, setScheduledDate] = useState(post?.scheduledDate ?? '');
  const [scheduledTime, setScheduledTime] = useState(post?.scheduledTime ?? '19:00');
  const [platforms, setPlatforms] = useState<PlatformId[]>(post?.platforms ?? ['youtube']);
  const [error, setError] = useState('');

  if (!post) return null;

  const togglePlatform = (id: PlatformId) => {
    setPlatforms((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSave = () => {
    if (!title.trim()) {
      setError('Video title is required.');
      return;
    }
    if (platforms.length === 0) {
      setError('Select at least one platform.');
      return;
    }
    if (!scheduledDate || !scheduledTime) {
      setError('Please pick a valid schedule date and time.');
      return;
    }

    onSave({
      ...post,
      title: title.trim(),
      description: description.trim(),
      scheduledDate,
      scheduledTime,
      platforms,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-scheduled-title"
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl bg-[#0F172A] border border-slate-700/80 shadow-2xl p-5 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="w-10 h-1.5 rounded-full bg-slate-700 mx-auto sm:hidden" aria-hidden="true" />

        <div className="flex items-center justify-between gap-3">
          <h3 id="edit-scheduled-title" className="font-display text-lg font-bold text-white">
            Edit Scheduled Post
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close edit dialog"
            className="min-w-[40px] min-h-[40px] rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/12 border border-rose-500/35 text-xs text-rose-200">
            {error}
          </div>
        )}

        <div className="space-y-3.5">
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label htmlFor="edit-post-title" className="text-xs font-medium text-slate-300">
                Video Title
              </label>
              <span className="text-xs font-mono-tabular text-slate-400">
                {title.length}/100
              </span>
            </div>
            <input
              id="edit-post-title"
              type="text"
              maxLength={100}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError('');
              }}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#1E293B] border border-slate-700 text-sm text-white focus:outline-none focus:border-teal-400/70"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="edit-post-desc" className="text-xs font-medium text-slate-300">
              Description
            </label>
            <textarea
              id="edit-post-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#1E293B] border border-slate-700 text-sm text-white focus:outline-none focus:border-teal-400/70"
            />
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-slate-300 block">Target Platforms</span>
            <div className="grid grid-cols-3 gap-2">
              {ALL_PLATFORMS.map((item) => {
                const active = platforms.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => togglePlatform(item.id)}
                    className={`min-h-[44px] px-2.5 py-2 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
                      active
                        ? 'bg-[#1E293B] border-teal-400/60 text-white'
                        : 'bg-[#0B1120] border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <PlatformLogo platformId={item.id} className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="edit-post-date" className="text-xs font-medium text-slate-300 block">
                Date
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-teal-300 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="edit-post-date"
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="w-full min-h-[44px] pl-9 pr-2.5 py-2 rounded-xl bg-[#1E293B] border border-slate-700 text-xs sm:text-sm text-white font-mono-tabular focus:outline-none focus:border-teal-400/70"
                />
              </div>
              <p className="text-[11px] text-slate-400">
                {formatScheduleDateDisplay(scheduledDate)}
              </p>
            </div>

            <div className="space-y-1">
              <label htmlFor="edit-post-time" className="text-xs font-medium text-slate-300 block">
                Time
              </label>
              <div className="relative">
                <Clock className="w-4 h-4 text-indigo-300 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="edit-post-time"
                  type="time"
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  className="w-full min-h-[44px] pl-9 pr-2.5 py-2 rounded-xl bg-[#1E293B] border border-slate-700 text-xs sm:text-sm text-white font-mono-tabular focus:outline-none focus:border-teal-400/70"
                />
              </div>
              <p className="text-[11px] text-slate-400">
                {formatScheduleTimeDisplay(scheduledTime)}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sm font-medium text-slate-200"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-brand-gradient bg-brand-gradient-hover text-sm font-semibold text-white flex items-center justify-center gap-1.5 shadow-md"
          >
            <Save className="w-4 h-4" />
            <span>Save Changes</span>
          </button>
        </div>
      </div>
    </div>
  );
}

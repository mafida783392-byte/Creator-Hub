import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { SUGGESTED_HASHTAGS } from '../data/defaults';
import { normalizeHashtag } from '../utils/formatters';

interface MetadataFormProps {
  title: string;
  onChangeTitle: (value: string) => void;
  description: string;
  onChangeDescription: (value: string) => void;
  hashtags: string[];
  onAddHashtag: (tag: string) => void;
  onRemoveHashtag: (tag: string) => void;
}

const MAX_TITLE_LENGTH = 100;
const MAX_DESCRIPTION_LENGTH = 2200;

export function MetadataForm({
  title,
  onChangeTitle,
  description,
  onChangeDescription,
  hashtags,
  onAddHashtag,
  onRemoveHashtag,
}: MetadataFormProps) {
  const [tagInput, setTagInput] = useState('');

  const handleCommitTag = () => {
    const parts = tagInput.split(/[\s,]+/).filter(Boolean);
    for (const part of parts) {
      const formatted = normalizeHashtag(part);
      if (formatted && formatted.length > 1) {
        onAddHashtag(formatted);
      }
    }
    setTagInput('');
  };

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      handleCommitTag();
    } else if (e.key === 'Backspace' && !tagInput && hashtags.length > 0) {
      onRemoveHashtag(hashtags[hashtags.length - 1]);
    }
  };

  const availableSuggestions = SUGGESTED_HASHTAGS.filter((tag) => !hashtags.includes(tag));

  return (
    <section aria-labelledby="metadata-heading" className="space-y-4">
      <h2 id="metadata-heading" className="font-display text-sm font-semibold text-slate-200">
        Post Details
      </h2>

      {/* Video Title */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="video-title-input" className="text-xs font-medium text-slate-300">
            Video Title
          </label>
          <span
            className={`text-xs font-mono-tabular ${
              title.length >= 90 ? 'text-amber-300' : 'text-slate-400'
            }`}
          >
            {title.length}/{MAX_TITLE_LENGTH}
          </span>
        </div>
        <input
          id="video-title-input"
          type="text"
          maxLength={MAX_TITLE_LENGTH}
          value={title}
          onChange={(e) => onChangeTitle(e.target.value)}
          placeholder="Give your video a punchy title..."
          className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#1E293B]/80 border border-slate-700/80 text-sm text-white placeholder:text-slate-500 transition-all focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-indigo-500/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
        />
      </div>

      {/* Description */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="video-description-input" className="text-xs font-medium text-slate-300">
            Description
          </label>
          <span className="text-xs font-mono-tabular text-slate-400">
            {description.length}/{MAX_DESCRIPTION_LENGTH}
          </span>
        </div>
        <textarea
          id="video-description-input"
          rows={3}
          maxLength={MAX_DESCRIPTION_LENGTH}
          value={description}
          onChange={(e) => onChangeDescription(e.target.value)}
          placeholder="Write your caption, timestamps, or call to action..."
          className="w-full px-3.5 py-3 rounded-xl bg-[#1E293B]/80 border border-slate-700/80 text-sm text-white placeholder:text-slate-500 leading-relaxed resize-y transition-all focus:outline-none focus:border-teal-400/70 focus:ring-2 focus:ring-indigo-500/25"
        />
      </div>

      {/* Interactive Hashtags */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="hashtag-input" className="text-xs font-medium text-slate-300">
            Tags / Hashtags
          </label>
          <span className="text-xs text-slate-400 font-mono-tabular">
            {hashtags.length} tags
          </span>
        </div>

        <div className="rounded-xl bg-[#1E293B]/80 border border-slate-700/80 p-2.5 space-y-2.5 focus-within:border-teal-400/70 focus-within:ring-2 focus-within:ring-indigo-500/25 transition-all">
          {hashtags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {hashtags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-full bg-indigo-500/18 border border-indigo-400/35 text-xs font-medium text-teal-200"
                >
                  <span>{tag}</span>
                  <button
                    type="button"
                    onClick={() => onRemoveHashtag(tag)}
                    aria-label={`Remove ${tag}`}
                    className="w-6 h-6 rounded-full hover:bg-slate-700/80 flex items-center justify-center text-slate-300 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2">
            <input
              id="hashtag-input"
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleTagKeyDown}
              placeholder="Add hashtag (e.g. gaming, viral, shorts)..."
              className="flex-1 min-w-0 min-h-[40px] px-2.5 py-1.5 bg-[#0F172A]/70 rounded-lg border border-slate-700/60 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400/60"
            />
            <button
              type="button"
              onClick={handleCommitTag}
              disabled={!tagInput.trim()}
              aria-label="Add hashtag"
              className="min-w-[44px] min-h-[44px] rounded-xl bg-brand-gradient bg-brand-gradient-hover disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center justify-center shadow-sm transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
        </div>

        {availableSuggestions.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            <span className="text-[11px] text-slate-400 mr-1">Quick add:</span>
            {availableSuggestions.slice(0, 5).map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => onAddHashtag(tag)}
                className="min-h-[30px] px-2.5 py-1 rounded-lg bg-slate-800/70 hover:bg-slate-700/80 border border-slate-700/60 text-[11px] font-medium text-slate-300 hover:text-teal-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
              >
                + {tag}
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

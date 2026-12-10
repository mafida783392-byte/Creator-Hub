import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Film,
  Pencil,
  RotateCcw,
  Send,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { CreatorPost } from '../types/creator';
import {
  formatScheduleDateDisplay,
  formatScheduleTimeDisplay,
  getScheduleCountdown,
} from '../utils/formatters';
import { PlatformLogo } from './PlatformLogos';

interface QueueViewProps {
  posts: CreatorPost[];
  onEditPost: (post: CreatorPost) => void;
  onCancelPost: (postId: string) => void;
  onPublishNow: (post: CreatorPost) => void;
  onRepostToEditor: (post: CreatorPost) => void;
  onGoToUpload: () => void;
}

type QueueFilter = 'all' | 'scheduled' | 'published';

export function QueueView({
  posts,
  onEditPost,
  onCancelPost,
  onPublishNow,
  onRepostToEditor,
  onGoToUpload,
}: QueueViewProps) {
  const [filter, setFilter] = useState<QueueFilter>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const scheduledCount = posts.filter((p) => p.status === 'scheduled').length;
  const publishedCount = posts.filter((p) => p.status === 'published').length;

  const filteredPosts = posts.filter((post) => {
    if (filter === 'all') return true;
    return post.status === filter;
  });

  const sortedPosts = [...filteredPosts].sort((a, b) => {
    if (a.status === 'scheduled' && b.status === 'published') return -1;
    if (a.status === 'published' && b.status === 'scheduled') return 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-white">
            Scheduled & History Queue
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Track upcoming drops and multi-platform publish history.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#0F172A] border border-slate-800 self-start">
          {(
            [
              { id: 'all', label: `All (${posts.length})` },
              { id: 'scheduled', label: `Scheduled (${scheduledCount})` },
              { id: 'published', label: `Published (${publishedCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                filter === tab.id
                  ? 'bg-brand-gradient text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {sortedPosts.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 surface-card p-8 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-800/80 border border-slate-700 mx-auto flex items-center justify-center text-teal-300">
            <UploadCloud className="w-6 h-6" />
          </div>
          <h3 className="font-display text-base font-semibold text-white">
            No {filter === 'all' ? 'posts' : filter} yet
          </h3>
          <p className="text-xs sm:text-sm text-slate-400 max-w-sm mx-auto">
            Upload a video from the Upload tab to publish immediately or schedule it for later.
          </p>
          <button
            type="button"
            onClick={onGoToUpload}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-brand-gradient bg-brand-gradient-hover text-xs sm:text-sm font-semibold text-white inline-flex items-center gap-2 shadow-md transition-all"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Create New Upload</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {sortedPosts.map((post) => {
            const isScheduled = post.status === 'scheduled';
            const isConfirmingDelete = confirmDeleteId === post.id;

            return (
              <article
                key={post.id}
                className="rounded-2xl border border-slate-700/70 surface-card p-4 flex flex-col justify-between gap-4 transition-colors hover:border-slate-600/80"
              >
                <div className="space-y-3">
                  {/* Top row: Thumbnail + Title + Status */}
                  <div className="flex items-start gap-3.5">
                    <div className="relative w-28 aspect-video rounded-xl overflow-hidden bg-slate-900 border border-slate-700/70 shrink-0">
                      {post.video.thumbnailUrl ? (
                        <img
                          src={post.video.thumbnailUrl}
                          alt={post.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-slate-800 flex items-center justify-center">
                          <Film className="w-5 h-5 text-slate-400" />
                        </div>
                      )}
                      <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/80 text-[10px] text-white font-mono-tabular">
                        {post.video.durationFormatted}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-sm sm:text-base font-semibold text-white leading-snug line-clamp-2">
                          {post.title}
                        </h3>
                        {isScheduled ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-500/15 border border-indigo-400/35 text-[11px] font-medium text-indigo-200 whitespace-nowrap shrink-0">
                            <Clock className="w-3 h-3 text-teal-300" />
                            <span>Scheduled</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/12 border border-emerald-500/35 text-[11px] font-medium text-[#10B981] whitespace-nowrap shrink-0">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Published</span>
                          </span>
                        )}
                      </div>

                      {/* Unboxed clean metadata line */}
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
                        {isScheduled ? (
                          <>
                            <span className="inline-flex items-center gap-1 text-slate-200 font-medium">
                              <Calendar className="w-3.5 h-3.5 text-teal-300" />
                              {formatScheduleDateDisplay(post.scheduledDate)}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular text-slate-300">
                              {formatScheduleTimeDisplay(post.scheduledTime)}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="text-teal-300 font-medium">
                              {getScheduleCountdown(post.scheduledDate, post.scheduledTime)}
                            </span>
                          </>
                        ) : (
                          <>
                            <span>
                              Published{' '}
                              {post.publishedAt
                                ? new Date(post.publishedAt).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    year: 'numeric',
                                  })
                                : 'recently'}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular">{post.video.fileSizeFormatted}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {post.description && (
                    <p className="text-xs text-slate-300/90 line-clamp-2 leading-relaxed">
                      {post.description}
                    </p>
                  )}

                  {/* Target Platforms + Clean unboxed hashtags */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-800/80">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-400">Targets:</span>
                      <div className="flex items-center gap-1.5">
                        {post.platforms.map((pid) => (
                          <span
                            key={pid}
                            className="w-6 h-6 rounded-lg bg-[#0F172A] border border-slate-700/80 flex items-center justify-center"
                            title={pid}
                          >
                            <PlatformLogo platformId={pid} className="w-3.5 h-3.5" />
                          </span>
                        ))}
                      </div>
                    </div>

                    {post.hashtags.length > 0 && (
                      <p className="text-[11px] text-teal-300/85 truncate max-w-[220px]">
                        {post.hashtags.slice(0, 4).join(' · ')}
                      </p>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                  {isConfirmingDelete ? (
                    <div className="w-full flex items-center justify-between gap-2 p-2 rounded-xl bg-rose-500/10 border border-rose-500/30">
                      <span className="text-xs text-rose-200 font-medium pl-1">
                        {isScheduled ? 'Cancel scheduled post?' : 'Delete from history?'}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[36px] px-3 py-1 rounded-lg bg-slate-800 text-xs font-medium text-slate-200 hover:bg-slate-700"
                        >
                          Keep
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDeleteId(null);
                            onCancelPost(post.id);
                          }}
                          className="min-h-[36px] px-3 py-1 rounded-lg bg-rose-600 text-xs font-semibold text-white hover:bg-rose-500"
                        >
                          Confirm
                        </button>
                      </div>
                    </div>
                  ) : isScheduled ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onEditPost(post)}
                        className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/80 text-xs font-medium text-slate-200 inline-flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onPublishNow(post)}
                        className="min-h-[40px] px-3 py-1.5 rounded-xl bg-brand-gradient bg-brand-gradient-hover text-xs font-semibold text-white inline-flex items-center gap-1.5 shadow-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Post Now</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(post.id)}
                        className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-800/60 hover:bg-rose-500/15 border border-slate-700/70 hover:border-rose-500/40 text-xs font-medium text-slate-300 hover:text-rose-200 inline-flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Cancel</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => onRepostToEditor(post)}
                        className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/80 text-xs font-medium text-slate-200 inline-flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Load to Studio</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(post.id)}
                        className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-800/60 hover:bg-rose-500/15 border border-slate-700/70 hover:border-rose-500/40 text-xs font-medium text-slate-300 hover:text-rose-200 inline-flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

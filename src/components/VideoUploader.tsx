import React, { useRef, useState } from 'react';
import { Film, Pencil, Play, Trash2, UploadCloud, Sparkles } from 'lucide-react';
import { VideoAsset } from '../types/creator';
import { SAMPLE_VIDEO_ASSETS } from '../data/defaults';
import { extractVideoMetadata } from '../utils/formatters';

interface VideoUploaderProps {
  video: VideoAsset | null;
  onSelectVideo: (video: VideoAsset) => void;
  onClearVideo: () => void;
  onError: (message: string) => void;
}

export function VideoUploader({
  video,
  onSelectVideo,
  onClearVideo,
  onError,
}: VideoUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [showSampleDrawer, setShowSampleDrawer] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (!file.type.startsWith('video/') && !/\.(mp4|mov|webm|mkv|m4v)$/i.test(file.name)) {
      onError('Please choose a valid video file (MP4, MOV, or WebM).');
      return;
    }
    setIsExtracting(true);
    setImgFailed(false);
    try {
      const fallbackThumb = SAMPLE_VIDEO_ASSETS[0].thumbnailUrl;
      const metadata = await extractVideoMetadata(file, fallbackThumb);
      onSelectVideo(metadata);
      setShowSampleDrawer(false);
    } catch {
      onError('Could not read video file metadata. Try another clip.');
    } finally {
      setIsExtracting(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    void handleFiles(e.dataTransfer.files);
  };

  const openFilePicker = () => {
    fileInputRef.current?.click();
  };

  return (
    <section aria-labelledby="video-upload-heading" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 id="video-upload-heading" className="font-display text-sm font-semibold text-slate-200">
          Video File
        </h2>
        {video && (
          <button
            type="button"
            onClick={() => setShowSampleDrawer((prev) => !prev)}
            className="text-xs font-medium text-teal-300 hover:text-teal-200 transition-colors min-h-[32px] px-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
          >
            {showSampleDrawer ? 'Hide samples' : 'Switch clip'}
          </button>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="video/*,.mp4,.mov,.webm,.m4v"
        className="sr-only"
        onChange={(e) => void handleFiles(e.target.files)}
      />

      {!video ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`relative rounded-2xl border-2 border-dashed p-5 sm:p-6 transition-all duration-150 surface-card ${
            isDragging
              ? 'border-indigo-400 bg-indigo-500/10 shadow-[0_0_32px_-8px_rgba(99,102,241,0.55)]'
              : 'border-teal-400/45 shadow-[0_0_28px_-12px_rgba(20,184,166,0.45)] hover:border-teal-300/70'
          }`}
        >
          <div className="flex flex-col items-center text-center">
            <button
              type="button"
              onClick={openFilePicker}
              disabled={isExtracting}
              className="w-12 h-12 rounded-2xl bg-[#0F172A] border border-teal-400/40 flex items-center justify-center text-teal-300 shadow-[0_0_20px_-6px_rgba(20,184,166,0.6)] mb-3 hover:scale-105 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
              aria-label="Browse video file"
            >
              <UploadCloud className="w-6 h-6" />
            </button>

            <p className="font-display text-sm sm:text-base font-semibold text-white">
              {isExtracting ? 'Preparing video preview...' : 'Drop your video here or browse'}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              MP4, MOV, or WebM · Vertical Reels/Shorts or 16:9 HD
            </p>

            <div className="flex flex-wrap items-center justify-center gap-2.5 mt-4">
              <button
                type="button"
                onClick={openFilePicker}
                disabled={isExtracting}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-brand-gradient bg-brand-gradient-hover text-xs sm:text-sm font-semibold text-white shadow-md transition-all active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
              >
                Choose Video
              </button>

              <button
                type="button"
                onClick={() => setShowSampleDrawer((prev) => !prev)}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-800/80 border border-slate-700/80 hover:border-slate-500 text-xs sm:text-sm font-medium text-slate-200 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
              >
                <Sparkles className="w-4 h-4 text-teal-300" />
                <span>Try sample clip</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`rounded-2xl border p-3.5 sm:p-4 surface-card transition-all duration-150 ${
            isDragging
              ? 'border-indigo-400 shadow-[0_0_28px_-8px_rgba(99,102,241,0.55)]'
              : 'border-teal-400/45 shadow-[0_0_24px_-10px_rgba(20,184,166,0.4)]'
          }`}
        >
          <div className="flex items-center gap-3.5 sm:gap-4">
            {/* Left: Video Thumbnail Preview with Duration Badge */}
            <div className="relative w-28 sm:w-36 aspect-video rounded-xl overflow-hidden bg-slate-900 border border-slate-700/70 shrink-0">
              {!imgFailed && video.thumbnailUrl ? (
                <img
                  src={video.thumbnailUrl}
                  alt={`Preview frame of ${video.fileName}`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-indigo-950 via-slate-900 to-teal-950 flex items-center justify-center">
                  <Film className="w-6 h-6 text-teal-300/80" />
                </div>
              )}

              <div
                className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/15"
                aria-hidden="true"
              />

              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="w-7 h-7 rounded-full bg-black/55 backdrop-blur-sm border border-white/25 flex items-center justify-center">
                  <Play className="w-3.5 h-3.5 text-white fill-white ml-0.5" />
                </span>
              </div>

              <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded-md bg-black/80 text-[11px] font-medium text-white font-mono-tabular">
                {video.durationFormatted}
              </span>
            </div>

            {/* Right: File Name, File Size, and Edit Icon */}
            <div className="flex-1 min-w-0">
              <p className="font-display text-sm sm:text-base font-semibold text-white truncate">
                {video.fileName}
              </p>
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-400 mt-1 font-mono-tabular">
                <span>{video.fileSizeFormatted}</span>
                {video.resolution && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{video.resolution}</span>
                  </>
                )}
              </div>
              <p className="text-[11px] text-teal-300/90 mt-1.5">
                Ready for multi-platform encoding
              </p>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={openFilePicker}
                title="Replace video file"
                aria-label="Edit or replace video file"
                className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/80 hover:border-teal-400/50 text-slate-200 flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onClearVideo}
                title="Remove video"
                aria-label="Remove selected video"
                className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-800/60 hover:bg-rose-500/15 border border-slate-700/70 hover:border-rose-500/40 text-slate-400 hover:text-rose-300 flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {showSampleDrawer && (
        <div className="rounded-2xl border border-slate-700/80 bg-[#0F172A]/95 p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-300">
              Select a sample studio clip
            </p>
            <button
              type="button"
              onClick={() => setShowSampleDrawer(false)}
              className="text-xs text-slate-400 hover:text-slate-200 px-2 py-1"
            >
              Close
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {SAMPLE_VIDEO_ASSETS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => {
                  setImgFailed(false);
                  onSelectVideo(sample);
                  setShowSampleDrawer(false);
                }}
                className={`flex sm:flex-col items-center sm:items-stretch gap-3 sm:gap-2 p-2 rounded-xl border text-left transition-colors min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                  video?.id === sample.id
                    ? 'border-teal-400/60 bg-teal-500/10'
                    : 'border-slate-800 bg-[#1E293B]/60 hover:border-slate-600'
                }`}
              >
                <div className="relative w-20 sm:w-full aspect-video rounded-lg overflow-hidden bg-slate-900 shrink-0">
                  <img
                    src={sample.thumbnailUrl}
                    alt={sample.fileName}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-1 right-1 px-1 py-0.5 rounded bg-black/80 text-[10px] text-white font-mono-tabular">
                    {sample.durationFormatted}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-slate-100 truncate">{sample.fileName}</p>
                  <p className="text-[11px] text-slate-400 font-mono-tabular">
                    {sample.fileSizeFormatted}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

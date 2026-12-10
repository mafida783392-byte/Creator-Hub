import { VideoAsset } from '../types/creator';

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 MB';
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = bytes;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  return `${value >= 100 || unitIndex <= 1 ? Math.round(value) : value.toFixed(1)} ${units[unitIndex]}`;
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '00:00';
  const totalSeconds = Math.round(seconds);
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  const mm = String(mins).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');
  if (hrs > 0) {
    return `${hrs}:${mm}:${ss}`;
  }
  return `${mm}:${ss}`;
}

export function formatScheduleDateDisplay(dateStr?: string): string {
  if (!dateStr) return 'Select date';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const [year, month, day] = parts;
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatScheduleTimeDisplay(timeStr?: string): string {
  if (!timeStr) return 'Select time';
  const [hourRaw, minRaw] = timeStr.split(':').map(Number);
  if (Number.isNaN(hourRaw) || Number.isNaN(minRaw)) return timeStr;
  const period = hourRaw >= 12 ? 'PM' : 'AM';
  const hour12 = hourRaw % 12 === 0 ? 12 : hourRaw % 12;
  return `${String(hour12).padStart(2, '0')}:${String(minRaw).padStart(2, '0')} ${period}`;
}

export function getScheduleCountdown(dateStr?: string, timeStr?: string): string {
  if (!dateStr || !timeStr) return 'Scheduled';
  const target = new Date(`${dateStr}T${timeStr}:00`);
  const diffMs = target.getTime() - Date.now();
  if (Number.isNaN(diffMs)) return 'Scheduled';
  if (diffMs <= 0) return 'Publishing soon';
  const totalMinutes = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  if (days > 0) return `In ${days}d ${hours}h`;
  if (hours > 0) return `In ${hours}h ${minutes}m`;
  return `In ${Math.max(1, minutes)}m`;
}

export function getDefaultScheduleDate(daysAhead = 3): string {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function normalizeHashtag(raw: string): string {
  const cleaned = raw.trim().replace(/\s+/g, '').replace(/^#+/, '');
  if (!cleaned) return '';
  return `#${cleaned.replace(/[^a-zA-Z0-9_]/g, '')}`;
}

export async function extractVideoMetadata(
  file: File,
  fallbackThumbnailUrl: string,
): Promise<VideoAsset> {
  const id = `vid_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const fileSizeFormatted = formatFileSize(file.size);

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;

    let settled = false;
    const finish = (durationSeconds: number, thumbnailUrl: string, resolution?: string) => {
      if (settled) return;
      settled = true;
      URL.revokeObjectURL(objectUrl);
      resolve({
        id,
        fileName: file.name,
        fileSizeBytes: file.size,
        fileSizeFormatted,
        durationSeconds,
        durationFormatted: formatDuration(durationSeconds),
        thumbnailUrl,
        mimeType: file.type || 'video/mp4',
        resolution,
        isSample: false,
      });
    };

    const timer = window.setTimeout(() => {
      finish(48, fallbackThumbnailUrl, '1080×1920');
    }, 2500);

    video.onloadedmetadata = () => {
      const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 48;
      const resolution =
        video.videoWidth && video.videoHeight ? `${video.videoWidth}×${video.videoHeight}` : undefined;
      const captureTime = Math.min(Math.max(duration * 0.15, 0.2), Math.max(duration - 0.1, 0.2));
      video.currentTime = captureTime;

      video.onseeked = () => {
        window.clearTimeout(timer);
        try {
          const canvas = document.createElement('canvas');
          const origW = video.videoWidth || 640;
          const origH = video.videoHeight || 360;
          const ratio = Math.min(1, 320 / origW, 180 / origH);
          const targetW = Math.max(160, Math.round(origW * ratio));
          const targetH = Math.max(90, Math.round(origH * ratio));
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(video, 0, 0, targetW, targetH);
            const encoded = canvas.toDataURL('image/jpeg', 0.72);
            finish(
              duration,
              encoded.length <= 90000 ? encoded : fallbackThumbnailUrl,
              resolution,
            );
            return;
          }
        } catch {
          // Use fallback thumbnail if canvas capture fails
        }
        finish(duration, fallbackThumbnailUrl, resolution);
      };
    };

    video.onerror = () => {
      window.clearTimeout(timer);
      finish(48, fallbackThumbnailUrl, '1080×1920');
    };

    video.src = objectUrl;
  });
}

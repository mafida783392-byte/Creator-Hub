import { PlatformId, PlatformUploadResult, VideoAsset } from '../types/creator';

export interface PlatformUploadPayload {
  title: string;
  description: string;
  hashtags: string[];
  video: VideoAsset;
  scheduledFor?: {
    date: string;
    time: string;
  };
}

export type ProgressCallback = (update: PlatformUploadResult) => void;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

async function runSimulatedUploadPipeline(
  platformId: PlatformId,
  stages: Array<{ progress: number; status: PlatformUploadResult['status']; label: string; delayMs: number }>,
  externalUrl: string,
  onProgress?: ProgressCallback,
): Promise<PlatformUploadResult> {
  let latest: PlatformUploadResult = {
    platformId,
    status: 'uploading',
    progress: 0,
    stageLabel: 'Preparing upload...',
  };

  onProgress?.(latest);

  for (const stage of stages) {
    await sleep(stage.delayMs);
    latest = {
      platformId,
      status: stage.status,
      progress: stage.progress,
      stageLabel: stage.label,
      externalPostUrl: stage.status === 'completed' ? externalUrl : undefined,
    };
    onProgress?.(latest);
  }

  return latest;
}

/**
 * Placeholder service for YouTube Data API v3 (`videos.insert`).
 * Replace with a server-side proxy call (`/api/platforms/youtube/upload`)
 * that exchanges stored OAuth credentials and streams the multipart/resumable video upload.
 */
export async function uploadToYouTube(
  payload: PlatformUploadPayload,
  onProgress?: ProgressCallback,
): Promise<PlatformUploadResult> {
  const slug = encodeURIComponent(payload.title.slice(0, 18) || 'video');
  return runSimulatedUploadPipeline(
    'youtube',
    [
      { progress: 18, status: 'uploading', label: 'Starting resumable session...', delayMs: 260 },
      { progress: 48, status: 'uploading', label: `Uploading ${payload.video.fileSizeFormatted}...`, delayMs: 420 },
      { progress: 78, status: 'processing', label: 'Processing Shorts & HD stream...', delayMs: 420 },
      { progress: 94, status: 'processing', label: 'Applying title & hashtags...', delayMs: 280 },
      { progress: 100, status: 'completed', label: 'Published on YouTube', delayMs: 220 },
    ],
    `https://youtube.com/shorts/${slug}`,
    onProgress,
  );
}

/**
 * Placeholder service for Instagram Graph API (`/{ig-user-id}/media` + `media_publish`).
 * Replace with a server-side endpoint (`/api/platforms/instagram/upload`)
 * that creates a REELS media container, polls container status, and publishes.
 */
export async function uploadToInstagram(
  payload: PlatformUploadPayload,
  onProgress?: ProgressCallback,
): Promise<PlatformUploadResult> {
  const slug = encodeURIComponent(payload.title.slice(0, 12) || 'reel');
  return runSimulatedUploadPipeline(
    'instagram',
    [
      { progress: 22, status: 'uploading', label: 'Creating Reels container...', delayMs: 300 },
      { progress: 56, status: 'uploading', label: `Transferring ${payload.video.fileName}...`, delayMs: 440 },
      { progress: 84, status: 'processing', label: 'Encoding 9:16 Reels feed...', delayMs: 420 },
      { progress: 100, status: 'completed', label: 'Published on Instagram', delayMs: 260 },
    ],
    `https://instagram.com/reel/${slug}`,
    onProgress,
  );
}

/**
 * Placeholder service for Facebook Graph API (`/{page-id}/videos` or Reels endpoint).
 * Replace with a server-side endpoint (`/api/platforms/facebook/upload`)
 * using a long-lived Page Access Token.
 */
export async function uploadToFacebook(
  payload: PlatformUploadPayload,
  onProgress?: ProgressCallback,
): Promise<PlatformUploadResult> {
  const slug = encodeURIComponent(payload.title.slice(0, 12) || 'watch');
  return runSimulatedUploadPipeline(
    'facebook',
    [
      { progress: 20, status: 'uploading', label: 'Authorizing Page stream...', delayMs: 240 },
      { progress: 52, status: 'uploading', label: 'Uploading video chunks...', delayMs: 380 },
      { progress: 82, status: 'processing', label: 'Syncing captions & tags...', delayMs: 360 },
      { progress: 100, status: 'completed', label: 'Published on Facebook', delayMs: 220 },
    ],
    `https://facebook.com/watch/${slug}`,
    onProgress,
  );
}

export async function uploadToSelectedPlatforms(
  platforms: PlatformId[],
  payload: PlatformUploadPayload,
  onPlatformProgress: (platformId: PlatformId, result: PlatformUploadResult) => void,
): Promise<PlatformUploadResult[]> {
  const runners: Record<PlatformId, typeof uploadToYouTube> = {
    youtube: uploadToYouTube,
    instagram: uploadToInstagram,
    facebook: uploadToFacebook,
  };

  return Promise.all(
    platforms.map((platformId) =>
      runners[platformId](payload, (update) => onPlatformProgress(platformId, update)),
    ),
  );
}

/**
 * Placeholder service for OAuth account linking.
 * Real implementation should redirect to `/api/auth/{platform}/connect`.
 */
export async function togglePlatformOAuthConnection(
  platformId: PlatformId,
  connect: boolean,
): Promise<{ platformId: PlatformId; connected: boolean; syncedAt: string }> {
  await sleep(320);
  return {
    platformId,
    connected: connect,
    syncedAt: 'Just now',
  };
}

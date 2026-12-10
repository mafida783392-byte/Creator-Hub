export type PlatformId = 'youtube' | 'instagram' | 'facebook';

export type NavTab = 'upload' | 'queue' | 'accounts' | 'settings';

export type PublishMode = 'now' | 'schedule';

export type PostStatus = 'scheduled' | 'published';

export interface VideoAsset {
  id: string;
  fileName: string;
  fileSizeBytes: number;
  fileSizeFormatted: string;
  durationSeconds: number;
  durationFormatted: string;
  thumbnailUrl: string;
  mimeType: string;
  resolution?: string;
  isSample?: boolean;
}

export interface PlatformAccount {
  id: PlatformId;
  name: string;
  handle: string;
  connected: boolean;
  selectedForUpload: boolean;
  audienceLabel: string;
  defaultFormat: string;
  lastSyncedAt: string;
  scopes: string[];
}

export interface PlatformUploadResult {
  platformId: PlatformId;
  status: 'idle' | 'uploading' | 'processing' | 'completed' | 'error';
  progress: number;
  stageLabel: string;
  externalPostUrl?: string;
}

export interface CreatorPost {
  id: string;
  title: string;
  description: string;
  hashtags: string[];
  video: VideoAsset;
  platforms: PlatformId[];
  mode: PublishMode;
  status: PostStatus;
  scheduledDate?: string; // YYYY-MM-DD
  scheduledTime?: string; // HH:mm
  createdAt: string;
  publishedAt?: string;
}

export interface CreatorSettings {
  defaultPublishMode: PublishMode;
  autoOptimizeAspect: boolean;
  includeWatermarkFree: boolean;
  notifyOnPublish: boolean;
  defaultHashtags: string[];
}

export interface UploadProgressState {
  isOpen: boolean;
  postTitle: string;
  platforms: Record<PlatformId, PlatformUploadResult>;
  completedAll: boolean;
}

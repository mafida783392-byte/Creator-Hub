import { CreatorPost, CreatorSettings, PlatformAccount, VideoAsset } from '../types/creator';
import { getDefaultScheduleDate } from '../utils/formatters';

export const SAMPLE_VIDEO_ASSETS: VideoAsset[] = [
  {
    id: 'sample_studio_edit',
    fileName: 'desk_setup_reel_4k.mp4',
    fileSizeBytes: 44_249_907,
    fileSizeFormatted: '42.2 MB',
    durationSeconds: 58,
    durationFormatted: '00:58',
    thumbnailUrl: '/src/assets/images/thumb_gaming_setup_1796884917925.jpg',
    mimeType: 'video/mp4',
    resolution: '1080×1920',
    isSample: true,
  },
  {
    id: 'sample_camera_rig',
    fileName: 'cinema_rig_breakdown.mov',
    fileSizeBytes: 68_157_440,
    fileSizeFormatted: '65.0 MB',
    durationSeconds: 84,
    durationFormatted: '01:24',
    thumbnailUrl: '/src/assets/images/thumb_camera_gear_1796884919844.jpg',
    mimeType: 'video/quicktime',
    resolution: '1080×1920',
    isSample: true,
  },
  {
    id: 'sample_night_walk',
    fileName: 'rainy_street_colorgrade.mp4',
    fileSizeBytes: 31_981_568,
    fileSizeFormatted: '30.5 MB',
    durationSeconds: 41,
    durationFormatted: '00:41',
    thumbnailUrl: '/src/assets/images/thumb_urban_night_1796884919309.jpg',
    mimeType: 'video/mp4',
    resolution: '1080×1920',
    isSample: true,
  },
];

export const DEFAULT_ACCOUNTS: PlatformAccount[] = [
  {
    id: 'youtube',
    name: 'YouTube',
    handle: '@MayaStudio',
    connected: true,
    selectedForUpload: true,
    audienceLabel: '148K subscribers',
    defaultFormat: 'Shorts & 4K Video',
    lastSyncedAt: 'Synced 5m ago',
    scopes: ['youtube.upload', 'youtube.readonly'],
  },
  {
    id: 'instagram',
    name: 'Instagram',
    handle: '@maya.creates',
    connected: true,
    selectedForUpload: true,
    audienceLabel: '92.4K followers',
    defaultFormat: 'Reels (9:16)',
    lastSyncedAt: 'Synced 5m ago',
    scopes: ['instagram_content_publish', 'instagram_basic'],
  },
  {
    id: 'facebook',
    name: 'Facebook',
    handle: 'Maya Studio Page',
    connected: true,
    selectedForUpload: true,
    audienceLabel: '64.1K followers',
    defaultFormat: 'Page Reels & Watch',
    lastSyncedAt: 'Synced 8m ago',
    scopes: ['pages_manage_posts', 'publish_video'],
  },
];

export const DEFAULT_POSTS: CreatorPost[] = [
  {
    id: 'post_scheduled_1',
    title: 'My 2027 Desk & Editing Workflow Upgrade',
    description:
      'Walking through the new acoustic layout, ultrawide timeline workflow, and mic chain for daily short-form edits.',
    hashtags: ['#setup', '#creator', '#editing', '#shorts'],
    video: SAMPLE_VIDEO_ASSETS[0],
    platforms: ['youtube', 'instagram', 'facebook'],
    mode: 'schedule',
    status: 'scheduled',
    scheduledDate: getDefaultScheduleDate(3),
    scheduledTime: '19:00',
    createdAt: '2026-12-09T18:10:00.000Z',
  },
  {
    id: 'post_scheduled_2',
    title: 'How I Rig a Mirrorless Cinema Camera in 60s',
    description:
      'Quick breakdown of my travel cage, top handle monitor mount, and ND filter setup for crisp studio interviews.',
    hashtags: ['#filmmaking', '#cameragear', '#reels'],
    video: SAMPLE_VIDEO_ASSETS[1],
    platforms: ['youtube', 'instagram'],
    mode: 'schedule',
    status: 'scheduled',
    scheduledDate: getDefaultScheduleDate(5),
    scheduledTime: '17:30',
    createdAt: '2026-12-08T14:20:00.000Z',
  },
  {
    id: 'post_published_1',
    title: 'Midnight Rain Color Grading Breakdown',
    description:
      'Turning raw log footage from a rainy downtown walk into a warm-amber & teal night look in three nodes.',
    hashtags: ['#colorgrading', '#cinematography', '#viral'],
    video: SAMPLE_VIDEO_ASSETS[2],
    platforms: ['youtube', 'instagram', 'facebook'],
    mode: 'now',
    status: 'published',
    createdAt: '2026-12-07T20:15:00.000Z',
    publishedAt: '2026-12-07T20:17:00.000Z',
  },
];

export const DEFAULT_SETTINGS: CreatorSettings = {
  defaultPublishMode: 'now',
  autoOptimizeAspect: true,
  includeWatermarkFree: true,
  notifyOnPublish: true,
  defaultHashtags: ['#creator', '#shorts', '#reels'],
};

export const SUGGESTED_HASHTAGS = [
  '#gaming',
  '#viral',
  '#shorts',
  '#reels',
  '#creator',
  '#tutorial',
  '#behindthescenes',
];

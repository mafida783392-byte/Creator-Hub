import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  DEFAULT_ACCOUNTS,
  DEFAULT_POSTS,
  DEFAULT_SETTINGS,
  SAMPLE_VIDEO_ASSETS,
} from '../data/defaults';
import {
  CreatorPost,
  CreatorSettings,
  PlatformAccount,
  PlatformId,
  VideoAsset,
} from '../types/creator';

function sanitizeVideoAsset(video: VideoAsset): VideoAsset {
  const safeThumb =
    video.thumbnailUrl && video.thumbnailUrl.length <= 95000
      ? video.thumbnailUrl
      : SAMPLE_VIDEO_ASSETS[0].thumbnailUrl;

  const clean: VideoAsset = {
    id: video.id.slice(0, 128),
    fileName: (video.fileName || 'video.mp4').slice(0, 180),
    fileSizeBytes: Number.isFinite(video.fileSizeBytes) ? Math.max(0, video.fileSizeBytes) : 0,
    fileSizeFormatted: (video.fileSizeFormatted || '0 MB').slice(0, 32),
    durationSeconds: Number.isFinite(video.durationSeconds)
      ? Math.max(0, video.durationSeconds)
      : 0,
    durationFormatted: (video.durationFormatted || '00:00').slice(0, 16),
    thumbnailUrl: safeThumb,
    mimeType: (video.mimeType || 'video/mp4').slice(0, 64),
  };

  if (video.resolution) {
    clean.resolution = video.resolution.slice(0, 32);
  }
  if (typeof video.isSample === 'boolean') {
    clean.isSample = video.isSample;
  }
  return clean;
}

export async function ensureWorkspaceInitialized(user: User): Promise<void> {
  const uid = user.uid;
  const userPath = `users/${uid}`;
  const userRef = doc(db, 'users', uid);

  let exists = false;
  try {
    const snap = await getDoc(userRef);
    exists = snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  if (exists) {
    return;
  }

  const displayName = (user.displayName || user.email?.split('@')[0] || 'Creator').slice(0, 80);

  try {
    // 1. Create the root workspace document first so subcollection Master Gate exists() passes
    await setDoc(userRef, {
      ownerId: uid,
      displayName,
      defaultPublishMode: DEFAULT_SETTINGS.defaultPublishMode,
      autoOptimizeAspect: DEFAULT_SETTINGS.autoOptimizeAspect,
      includeWatermarkFree: DEFAULT_SETTINGS.includeWatermarkFree,
      notifyOnPublish: DEFAULT_SETTINGS.notifyOnPublish,
      defaultHashtags: DEFAULT_SETTINGS.defaultHashtags.slice(0, 15),
      demoSeeded: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, userPath);
  }

  // 2. Seed initial connected platform accounts and starter posts in one batch
  try {
    const batch = writeBatch(db);

    for (const acc of DEFAULT_ACCOUNTS) {
      const accountRef = doc(db, 'users', uid, 'accounts', acc.id);
      batch.set(accountRef, {
        ownerId: uid,
        platformId: acc.id,
        name: acc.name.slice(0, 32),
        handle: acc.handle.slice(0, 80),
        connected: acc.connected,
        selectedForUpload: acc.selectedForUpload,
        audienceLabel: acc.audienceLabel.slice(0, 60),
        defaultFormat: acc.defaultFormat.slice(0, 60),
        lastSyncedAt: acc.lastSyncedAt.slice(0, 60),
        scopes: acc.scopes.slice(0, 10),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const post of DEFAULT_POSTS) {
      const postRef = doc(db, 'users', uid, 'posts', post.id);
      const baseData: Record<string, unknown> = {
        ownerId: uid,
        title: post.title.slice(0, 100),
        description: post.description.slice(0, 2200),
        hashtags: post.hashtags.slice(0, 20),
        video: sanitizeVideoAsset(post.video),
        platforms: post.platforms.slice(0, 3),
        mode: post.mode,
        status: post.status,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (post.scheduledDate) baseData.scheduledDate = post.scheduledDate.slice(0, 20);
      if (post.scheduledTime) baseData.scheduledTime = post.scheduledTime.slice(0, 10);
      if (post.publishedAt) baseData.publishedAt = post.publishedAt.slice(0, 40);

      batch.set(postRef, baseData);
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}/accounts+posts`);
  }
}

export function subscribeUserWorkspace(
  uid: string,
  onSettings: (settings: CreatorSettings) => void,
): Unsubscribe {
  const path = `users/${uid}`;
  return onSnapshot(
    doc(db, 'users', uid),
    (snap) => {
      if (!snap.exists()) return;
      const data = snap.data();
      onSettings({
        defaultPublishMode: data.defaultPublishMode === 'schedule' ? 'schedule' : 'now',
        autoOptimizeAspect: Boolean(data.autoOptimizeAspect),
        includeWatermarkFree: Boolean(data.includeWatermarkFree),
        notifyOnPublish: Boolean(data.notifyOnPublish),
        defaultHashtags: Array.isArray(data.defaultHashtags)
          ? data.defaultHashtags.map(String)
          : DEFAULT_SETTINGS.defaultHashtags,
      });
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    },
  );
}

export function subscribeUserAccounts(
  uid: string,
  onAccounts: (accounts: PlatformAccount[]) => void,
): Unsubscribe {
  const path = `users/${uid}/accounts`;
  const q = query(collection(db, 'users', uid, 'accounts'), where('ownerId', '==', uid), limit(10));
  const order: Record<PlatformId, number> = { youtube: 0, instagram: 1, facebook: 2 };

  return onSnapshot(
    q,
    (snapshot) => {
      const items: PlatformAccount[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: data.platformId as PlatformId,
          name: String(data.name),
          handle: String(data.handle),
          connected: Boolean(data.connected),
          selectedForUpload: Boolean(data.selectedForUpload),
          audienceLabel: String(data.audienceLabel),
          defaultFormat: String(data.defaultFormat),
          lastSyncedAt: String(data.lastSyncedAt),
          scopes: Array.isArray(data.scopes) ? data.scopes.map(String) : [],
        };
      });
      items.sort((a, b) => (order[a.id] ?? 9) - (order[b.id] ?? 9));
      if (items.length > 0) {
        onAccounts(items);
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export function subscribeUserPosts(
  uid: string,
  onPosts: (posts: CreatorPost[]) => void,
): Unsubscribe {
  const path = `users/${uid}/posts`;
  const q = query(collection(db, 'users', uid, 'posts'), where('ownerId', '==', uid), limit(50));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: CreatorPost[] = snapshot.docs.map((d) => {
        const data = d.data();
        const createdTimestamp = data.createdAt?.toDate
          ? data.createdAt.toDate().toISOString()
          : new Date().toISOString();

        return {
          id: d.id,
          title: String(data.title || ''),
          description: String(data.description || ''),
          hashtags: Array.isArray(data.hashtags) ? data.hashtags.map(String) : [],
          video: data.video as VideoAsset,
          platforms: Array.isArray(data.platforms)
            ? (data.platforms as PlatformId[])
            : ['youtube'],
          mode: data.mode === 'schedule' ? 'schedule' : 'now',
          status: data.status === 'published' ? 'published' : 'scheduled',
          scheduledDate: data.scheduledDate ? String(data.scheduledDate) : undefined,
          scheduledTime: data.scheduledTime ? String(data.scheduledTime) : undefined,
          publishedAt: data.publishedAt ? String(data.publishedAt) : undefined,
          createdAt: createdTimestamp,
        };
      });
      onPosts(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export async function updateWorkspaceSettings(
  uid: string,
  settings: CreatorSettings,
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      defaultPublishMode: settings.defaultPublishMode,
      autoOptimizeAspect: settings.autoOptimizeAspect,
      includeWatermarkFree: settings.includeWatermarkFree,
      notifyOnPublish: settings.notifyOnPublish,
      defaultHashtags: settings.defaultHashtags.slice(0, 15).map((t) => String(t).slice(0, 40)),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateFirestoreAccount(
  uid: string,
  account: PlatformAccount,
): Promise<void> {
  const path = `users/${uid}/accounts/${account.id}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'accounts', account.id), {
      handle: account.handle.trim().slice(0, 80) || account.name,
      connected: account.connected,
      selectedForUpload: account.selectedForUpload,
      lastSyncedAt: account.lastSyncedAt.slice(0, 60),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createFirestorePost(uid: string, post: CreatorPost): Promise<void> {
  const path = `users/${uid}/posts/${post.id}`;
  const payload: Record<string, unknown> = {
    ownerId: uid,
    title: post.title.trim().slice(0, 100),
    description: post.description.trim().slice(0, 2200),
    hashtags: post.hashtags.slice(0, 20).map((t) => t.slice(0, 40)),
    video: sanitizeVideoAsset(post.video),
    platforms: post.platforms.slice(0, 3),
    mode: post.mode,
    status: post.status,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (post.scheduledDate) payload.scheduledDate = post.scheduledDate.slice(0, 20);
  if (post.scheduledTime) payload.scheduledTime = post.scheduledTime.slice(0, 10);
  if (post.publishedAt) payload.publishedAt = post.publishedAt.slice(0, 40);

  try {
    await setDoc(doc(db, 'users', uid, 'posts', post.id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateScheduledFirestorePost(
  uid: string,
  post: CreatorPost,
): Promise<void> {
  const path = `users/${uid}/posts/${post.id}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'posts', post.id), {
      title: post.title.trim().slice(0, 100),
      description: post.description.trim().slice(0, 2200),
      hashtags: post.hashtags.slice(0, 20).map((t) => t.slice(0, 40)),
      platforms: post.platforms.slice(0, 3),
      scheduledDate: (post.scheduledDate || '').slice(0, 20),
      scheduledTime: (post.scheduledTime || '').slice(0, 10),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function markFirestorePostPublished(
  uid: string,
  postId: string,
  publishedAt: string,
): Promise<void> {
  const path = `users/${uid}/posts/${postId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'posts', postId), {
      status: 'published',
      mode: 'now',
      publishedAt: publishedAt.slice(0, 40),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteFirestorePost(uid: string, postId: string): Promise<void> {
  const path = `users/${uid}/posts/${postId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'posts', postId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function resetUserDemoWorkspace(uid: string): Promise<void> {
  try {
    const batch = writeBatch(db);

    batch.update(doc(db, 'users', uid), {
      defaultPublishMode: DEFAULT_SETTINGS.defaultPublishMode,
      autoOptimizeAspect: DEFAULT_SETTINGS.autoOptimizeAspect,
      includeWatermarkFree: DEFAULT_SETTINGS.includeWatermarkFree,
      notifyOnPublish: DEFAULT_SETTINGS.notifyOnPublish,
      defaultHashtags: DEFAULT_SETTINGS.defaultHashtags.slice(0, 15),
      demoSeeded: true,
      updatedAt: serverTimestamp(),
    });

    for (const acc of DEFAULT_ACCOUNTS) {
      batch.update(doc(db, 'users', uid, 'accounts', acc.id), {
        handle: acc.handle.slice(0, 80),
        connected: acc.connected,
        selectedForUpload: acc.selectedForUpload,
        lastSyncedAt: acc.lastSyncedAt.slice(0, 60),
        updatedAt: serverTimestamp(),
      });
    }

    for (const post of DEFAULT_POSTS) {
      const postRef = doc(db, 'users', uid, 'posts', post.id);
      const baseData: Record<string, unknown> = {
        ownerId: uid,
        title: post.title.slice(0, 100),
        description: post.description.slice(0, 2200),
        hashtags: post.hashtags.slice(0, 20),
        video: sanitizeVideoAsset(post.video),
        platforms: post.platforms.slice(0, 3),
        mode: post.mode,
        status: post.status,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (post.scheduledDate) baseData.scheduledDate = post.scheduledDate.slice(0, 20);
      if (post.scheduledTime) baseData.scheduledTime = post.scheduledTime.slice(0, 10);
      if (post.publishedAt) baseData.publishedAt = post.publishedAt.slice(0, 40);
      batch.set(postRef, baseData);
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
  }
}

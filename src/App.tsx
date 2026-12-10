/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import {
  CreatorPost,
  CreatorSettings,
  NavTab,
  PlatformAccount,
  PlatformId,
  PlatformUploadResult,
  PublishMode,
  UploadProgressState,
  VideoAsset,
} from './types/creator';
import { DEFAULT_ACCOUNTS, DEFAULT_POSTS, DEFAULT_SETTINGS } from './data/defaults';
import { getDefaultScheduleDate } from './utils/formatters';
import { uploadToSelectedPlatforms } from './services/platformUploadService';
import { useLocalStorage } from './hooks/useLocalStorage';
import { auth, signInWithGoogle, signOutUser } from './firebase';
import {
  createFirestorePost,
  deleteFirestorePost,
  ensureWorkspaceInitialized,
  markFirestorePostPublished,
  resetUserDemoWorkspace,
  subscribeUserAccounts,
  subscribeUserPosts,
  subscribeUserWorkspace,
  updateFirestoreAccount,
  updateScheduledFirestorePost,
  updateWorkspaceSettings,
} from './services/firestoreService';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { PlatformSelector } from './components/PlatformSelector';
import { VideoUploader } from './components/VideoUploader';
import { MetadataForm } from './components/MetadataForm';
import { PublishPanel } from './components/PublishPanel';
import { UploadProgressModal } from './components/UploadProgressModal';
import { QueueView } from './components/QueueView';
import { EditScheduledModal } from './components/EditScheduledModal';
import { AccountsView } from './components/AccountsView';
import { SettingsView } from './components/SettingsView';

interface ToastMessage {
  id: number;
  type: 'success' | 'error';
  text: string;
}

const STORAGE_KEYS = {
  accounts: 'creator_hub_accounts_v1',
  posts: 'creator_hub_posts_v1',
  settings: 'creator_hub_settings_v1',
  draft: 'creator_hub_draft_v1',
};

interface DraftState {
  title: string;
  description: string;
  hashtags: string[];
  video: VideoAsset | null;
}

const INITIAL_DRAFT: DraftState = {
  title: '',
  description: '',
  hashtags: ['#creator', '#shorts', '#reels'],
  video: null,
};

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('upload');

  // Firebase Auth state
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [workspaceReady, setWorkspaceReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);

  // Local fallback state (active when signed out)
  const [localAccounts, setLocalAccounts] = useLocalStorage<PlatformAccount[]>(
    STORAGE_KEYS.accounts,
    DEFAULT_ACCOUNTS,
  );
  const [localPosts, setLocalPosts] = useLocalStorage<CreatorPost[]>(
    STORAGE_KEYS.posts,
    DEFAULT_POSTS,
  );
  const [localSettings, setLocalSettings] = useLocalStorage<CreatorSettings>(
    STORAGE_KEYS.settings,
    DEFAULT_SETTINGS,
  );
  const [draft, setDraft] = useLocalStorage<DraftState>(STORAGE_KEYS.draft, INITIAL_DRAFT);

  // Cloud Firestore state (active when signed in)
  const [cloudAccounts, setCloudAccounts] = useState<PlatformAccount[]>(DEFAULT_ACCOUNTS);
  const [cloudPosts, setCloudPosts] = useState<CreatorPost[]>([]);
  const [cloudSettings, setCloudSettings] = useState<CreatorSettings>(DEFAULT_SETTINGS);

  const accounts = user ? cloudAccounts : localAccounts;
  const posts = user ? cloudPosts : localPosts;
  const settings = user ? cloudSettings : localSettings;

  const [publishMode, setPublishMode] = useState<PublishMode>(settings.defaultPublishMode);
  const [scheduledDate, setScheduledDate] = useState<string>(() => getDefaultScheduleDate(3));
  const [scheduledTime, setScheduledTime] = useState<string>('19:00');
  const [editingPost, setEditingPost] = useState<CreatorPost | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const [uploadState, setUploadState] = useState<UploadProgressState>({
    isOpen: false,
    postTitle: '',
    platforms: {} as Record<PlatformId, PlatformUploadResult>,
    completedAll: false,
  });

  const showToast = (type: 'success' | 'error', text: string) => {
    const id = Date.now();
    setToast({ id, type, text });
    window.setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 3600);
  };

  // Subscribe to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setWorkspaceReady(false);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Initialize workspace doc once per new user before opening listeners
  useEffect(() => {
    if (!authReady || !user) return;
    let cancelled = false;
    void ensureWorkspaceInitialized(user)
      .then(() => {
        if (!cancelled) setWorkspaceReady(true);
      })
      .catch((err) => {
        if (!cancelled) {
          showToast(
            'error',
            err instanceof Error ? 'Unable to sync Firebase workspace.' : 'Firebase sync error.',
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  // Attach Firestore listeners only when auth is ready and workspace exists
  useEffect(() => {
    if (!authReady || !user || !workspaceReady) return;
    const uid = user.uid;
    const unsubWorkspace = subscribeUserWorkspace(uid, (nextSettings) => {
      setCloudSettings(nextSettings);
    });
    const unsubAccounts = subscribeUserAccounts(uid, (nextAccounts) => {
      setCloudAccounts(nextAccounts);
    });
    const unsubPosts = subscribeUserPosts(uid, (nextPosts) => {
      setCloudPosts(nextPosts);
    });

    return () => {
      unsubWorkspace();
      unsubAccounts();
      unsubPosts();
    };
  }, [authReady, user, workspaceReady]);

  const handleSignIn = async () => {
    setAuthBusy(true);
    try {
      const signedInUser = await signInWithGoogle();
      showToast('success', `Synced with Firebase (${signedInUser.email || 'Google Account'}).`);
    } catch (error) {
      const message =
        error instanceof Error && error.message.includes('popup-closed-by-user')
          ? 'Sign-in cancelled.'
          : 'Could not sign in with Google. Please try again.';
      showToast('error', message);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    try {
      await signOutUser();
      showToast('success', 'Signed out. Using local browser storage.');
    } catch {
      showToast('error', 'Failed to sign out cleanly.');
    } finally {
      setAuthBusy(false);
    }
  };

  const connectedCount = useMemo(
    () => accounts.filter((a) => a.connected).length,
    [accounts],
  );

  const selectedPlatforms = useMemo(
    () => accounts.filter((a) => a.connected && a.selectedForUpload),
    [accounts],
  );

  const scheduledCount = useMemo(
    () => posts.filter((p) => p.status === 'scheduled').length,
    [posts],
  );

  const handleTogglePlatform = (platformId: PlatformId) => {
    const target = accounts.find((acc) => acc.id === platformId);
    if (!target) return;
    const updated = { ...target, selectedForUpload: !target.selectedForUpload };

    if (user && workspaceReady) {
      setCloudAccounts((prev) => prev.map((a) => (a.id === platformId ? updated : a)));
      void updateFirestoreAccount(user.uid, updated);
    } else {
      setLocalAccounts((prev) => prev.map((a) => (a.id === platformId ? updated : a)));
    }
  };

  const handleUpdateAccount = (updated: PlatformAccount) => {
    if (user && workspaceReady) {
      setCloudAccounts((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
      void updateFirestoreAccount(user.uid, updated);
    } else {
      setLocalAccounts((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
    }
  };

  const handleUpdateSettings = (updated: CreatorSettings) => {
    if (user && workspaceReady) {
      setCloudSettings(updated);
      void updateWorkspaceSettings(user.uid, updated);
    } else {
      setLocalSettings(updated);
    }
  };

  const handleAddHashtag = (tag: string) => {
    setDraft((prev) => {
      if (prev.hashtags.includes(tag) || prev.hashtags.length >= 20) return prev;
      return { ...prev, hashtags: [...prev.hashtags, tag] };
    });
  };

  const handleRemoveHashtag = (tag: string) => {
    setDraft((prev) => ({
      ...prev,
      hashtags: prev.hashtags.filter((item) => item !== tag),
    }));
  };

  const startMultiPlatformUpload = async (payload: {
    title: string;
    description: string;
    hashtags: string[];
    video: VideoAsset;
    platforms: PlatformId[];
    existingScheduledPostId?: string;
  }) => {
    const initialMap = {} as Record<PlatformId, PlatformUploadResult>;
    for (const pid of payload.platforms) {
      initialMap[pid] = {
        platformId: pid,
        status: 'uploading',
        progress: 4,
        stageLabel: 'Initializing connection...',
      };
    }

    setUploadState({
      isOpen: true,
      postTitle: payload.title,
      platforms: initialMap,
      completedAll: false,
    });

    await uploadToSelectedPlatforms(
      payload.platforms,
      {
        title: payload.title,
        description: payload.description,
        hashtags: payload.hashtags,
        video: payload.video,
      },
      (pid, result) => {
        setUploadState((prev) => ({
          ...prev,
          platforms: {
            ...prev.platforms,
            [pid]: result,
          },
        }));
      },
    );

    const nowIso = new Date().toISOString();

    if (user && workspaceReady) {
      if (payload.existingScheduledPostId) {
        await markFirestorePostPublished(user.uid, payload.existingScheduledPostId, nowIso);
      } else {
        const newPost: CreatorPost = {
          id: `post_${Date.now()}`,
          title: payload.title,
          description: payload.description,
          hashtags: payload.hashtags,
          video: payload.video,
          platforms: payload.platforms,
          mode: 'now',
          status: 'published',
          createdAt: nowIso,
          publishedAt: nowIso,
        };
        await createFirestorePost(user.uid, newPost);
      }
    } else {
      setLocalPosts((prev) => {
        if (payload.existingScheduledPostId) {
          return prev.map((item) =>
            item.id === payload.existingScheduledPostId
              ? {
                  ...item,
                  mode: 'now',
                  status: 'published',
                  publishedAt: nowIso,
                }
              : item,
          );
        }

        const newPost: CreatorPost = {
          id: `post_${Date.now()}`,
          title: payload.title,
          description: payload.description,
          hashtags: payload.hashtags,
          video: payload.video,
          platforms: payload.platforms,
          mode: 'now',
          status: 'published',
          createdAt: nowIso,
          publishedAt: nowIso,
        };
        return [newPost, ...prev];
      });
    }

    setUploadState((prev) => ({ ...prev, completedAll: true }));
    if (!payload.existingScheduledPostId) {
      setDraft((prev) => ({
        ...prev,
        title: '',
        description: '',
        video: null,
      }));
    }
    if (settings.notifyOnPublish) {
      showToast('success', `Published "${payload.title}" to ${payload.platforms.length} platforms.`);
    }
  };

  const handlePublishOrSchedule = async () => {
    if (!draft.video) {
      showToast('error', 'Select or drop a video file before continuing.');
      return;
    }
    if (!draft.title.trim()) {
      showToast('error', 'Add a video title before publishing or scheduling.');
      return;
    }
    if (selectedPlatforms.length === 0) {
      showToast('error', 'Select at least one connected platform.');
      return;
    }

    const platformIds = selectedPlatforms.map((p) => p.id);

    if (publishMode === 'now') {
      void startMultiPlatformUpload({
        title: draft.title.trim().slice(0, 100),
        description: draft.description.trim().slice(0, 2200),
        hashtags: draft.hashtags.slice(0, 20),
        video: draft.video,
        platforms: platformIds,
      });
      return;
    }

    if (!scheduledDate || !scheduledTime) {
      showToast('error', 'Choose both a date and time to schedule your upload.');
      return;
    }

    const newScheduledPost: CreatorPost = {
      id: `post_${Date.now()}`,
      title: draft.title.trim().slice(0, 100),
      description: draft.description.trim().slice(0, 2200),
      hashtags: draft.hashtags.slice(0, 20),
      video: draft.video,
      platforms: platformIds,
      mode: 'schedule',
      status: 'scheduled',
      scheduledDate,
      scheduledTime,
      createdAt: new Date().toISOString(),
    };

    if (user && workspaceReady) {
      await createFirestorePost(user.uid, newScheduledPost);
    } else {
      setLocalPosts((prev) => [newScheduledPost, ...prev]);
    }

    setDraft((prev) => ({
      ...prev,
      title: '',
      description: '',
      video: null,
    }));
    showToast('success', 'Post scheduled! Added to your Queue.');
    setActiveTab('queue');
  };

  const handleSaveEditedPost = async (updated: CreatorPost) => {
    if (user && workspaceReady) {
      await updateScheduledFirestorePost(user.uid, updated);
    } else {
      setLocalPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    }
    setEditingPost(null);
    showToast('success', 'Scheduled post updated.');
  };

  const handleCancelPost = async (postId: string) => {
    if (user && workspaceReady) {
      await deleteFirestorePost(user.uid, postId);
    } else {
      setLocalPosts((prev) => prev.filter((p) => p.id !== postId));
    }
    showToast('success', 'Post removed from queue.');
  };

  const handlePublishQueuedNow = (post: CreatorPost) => {
    void startMultiPlatformUpload({
      title: post.title,
      description: post.description,
      hashtags: post.hashtags,
      video: post.video,
      platforms: post.platforms,
      existingScheduledPostId: post.id,
    });
  };

  const handleRepostToEditor = (post: CreatorPost) => {
    setDraft({
      title: post.title,
      description: post.description,
      hashtags: post.hashtags,
      video: post.video,
    });
    setActiveTab('upload');
    showToast('success', 'Loaded post into Upload Studio.');
  };

  const handleResetAllData = async () => {
    if (user && workspaceReady) {
      await resetUserDemoWorkspace(user.uid);
    } else {
      setLocalAccounts(DEFAULT_ACCOUNTS);
      setLocalPosts(DEFAULT_POSTS);
      setLocalSettings(DEFAULT_SETTINGS);
    }
    setDraft(INITIAL_DRAFT);
    setPublishMode(DEFAULT_SETTINGS.defaultPublishMode);
    showToast('success', 'Demo data restored.');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        activeTab={activeTab}
        connectedCount={connectedCount}
        user={user}
        authBusy={authBusy}
        onSignIn={() => void handleSignIn()}
        onNavigateAccounts={() => setActiveTab('accounts')}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md pointer-events-auto">
          <div
            role="status"
            className={`rounded-xl border px-4 py-3 shadow-xl backdrop-blur-md flex items-center justify-between gap-3 ${
              toast.type === 'success'
                ? 'bg-[#0F172A]/95 border-emerald-500/45 text-emerald-200'
                : 'bg-[#0F172A]/95 border-rose-500/45 text-rose-200'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {toast.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              )}
              <p className="text-xs sm:text-sm font-medium truncate">{toast.text}</p>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="text-slate-400 hover:text-white p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-24">
        {activeTab === 'upload' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6 space-y-6">
              <PlatformSelector
                accounts={accounts}
                onTogglePlatform={handleTogglePlatform}
                onManageAccounts={() => setActiveTab('accounts')}
              />

              <VideoUploader
                video={draft.video}
                onSelectVideo={(video) => setDraft((prev) => ({ ...prev, video }))}
                onClearVideo={() => setDraft((prev) => ({ ...prev, video: null }))}
                onError={(msg) => showToast('error', msg)}
              />
            </div>

            <div className="lg:col-span-6 space-y-6">
              <MetadataForm
                title={draft.title}
                onChangeTitle={(title) => setDraft((prev) => ({ ...prev, title }))}
                description={draft.description}
                onChangeDescription={(description) =>
                  setDraft((prev) => ({ ...prev, description }))
                }
                hashtags={draft.hashtags}
                onAddHashtag={handleAddHashtag}
                onRemoveHashtag={handleRemoveHashtag}
              />

              <PublishPanel
                mode={publishMode}
                onChangeMode={setPublishMode}
                scheduledDate={scheduledDate}
                onChangeDate={setScheduledDate}
                scheduledTime={scheduledTime}
                onChangeTime={setScheduledTime}
                selectedPlatformNames={selectedPlatforms.map((p) => p.name)}
                onSubmit={() => void handlePublishOrSchedule()}
                isSubmitting={uploadState.isOpen && !uploadState.completedAll}
              />
            </div>
          </div>
        )}

        {activeTab === 'queue' && (
          <QueueView
            posts={posts}
            onEditPost={(post) => setEditingPost(post)}
            onCancelPost={(id) => void handleCancelPost(id)}
            onPublishNow={handlePublishQueuedNow}
            onRepostToEditor={handleRepostToEditor}
            onGoToUpload={() => setActiveTab('upload')}
          />
        )}

        {activeTab === 'accounts' && (
          <AccountsView
            accounts={accounts}
            onUpdateAccount={handleUpdateAccount}
            user={user}
            authBusy={authBusy}
            onSignIn={() => void handleSignIn()}
            onSignOut={() => void handleSignOut()}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onApplyDefaultHashtags={() =>
              setDraft((prev) => ({
                ...prev,
                hashtags: Array.from(new Set([...prev.hashtags, ...settings.defaultHashtags])).slice(
                  0,
                  20,
                ),
              }))
            }
            onResetAllData={() => void handleResetAllData()}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        scheduledCount={scheduledCount}
      />

      <UploadProgressModal
        state={uploadState}
        onClose={() => setUploadState((prev) => ({ ...prev, isOpen: false }))}
        onViewHistory={() => {
          setUploadState((prev) => ({ ...prev, isOpen: false }));
          setActiveTab('queue');
        }}
      />

      <EditScheduledModal
        key={editingPost?.id ?? 'closed'}
        post={editingPost}
        onClose={() => setEditingPost(null)}
        onSave={(updated) => void handleSaveEditedPost(updated)}
      />
    </div>
  );
}

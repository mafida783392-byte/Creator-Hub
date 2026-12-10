import React, { useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  Code2,
  Link2,
  Loader2,
  LogIn,
  LogOut,
  Pencil,
  RefreshCw,
  Unlink,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { PlatformAccount, PlatformId } from '../types/creator';
import { PlatformLogo } from './PlatformLogos';
import { togglePlatformOAuthConnection } from '../services/platformUploadService';

interface AccountsViewProps {
  accounts: PlatformAccount[];
  onUpdateAccount: (updated: PlatformAccount) => void;
  user: User | null;
  authBusy: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function AccountsView({
  accounts,
  onUpdateAccount,
  user,
  authBusy,
  onSignIn,
  onSignOut,
}: AccountsViewProps) {
  const [busyPlatform, setBusyPlatform] = useState<PlatformId | null>(null);
  const [editingHandleId, setEditingHandleId] = useState<PlatformId | null>(null);
  const [draftHandle, setDraftHandle] = useState('');

  const handleToggleConnection = async (account: PlatformAccount) => {
    setBusyPlatform(account.id);
    try {
      const result = await togglePlatformOAuthConnection(account.id, !account.connected);
      onUpdateAccount({
        ...account,
        connected: result.connected,
        selectedForUpload: result.connected ? account.selectedForUpload : false,
        lastSyncedAt: result.connected ? 'Synced just now' : 'Disconnected',
      });
    } finally {
      setBusyPlatform(null);
    }
  };

  const handleSync = async (account: PlatformAccount) => {
    setBusyPlatform(account.id);
    try {
      await togglePlatformOAuthConnection(account.id, true);
      onUpdateAccount({
        ...account,
        lastSyncedAt: 'Synced just now',
      });
    } finally {
      setBusyPlatform(null);
    }
  };

  const handleSaveHandle = (account: PlatformAccount) => {
    const trimmed = draftHandle.trim();
    if (trimmed) {
      onUpdateAccount({ ...account, handle: trimmed });
    }
    setEditingHandleId(null);
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-lg sm:text-xl font-bold text-white">
          Connected Accounts
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
          Sync your Creator Hub workspace with Firebase and manage your publishing channels.
        </p>
      </div>

      {/* Firebase Cloud Sync & Google Authentication Card */}
      <div className="rounded-2xl border border-teal-400/40 surface-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-[0_0_24px_-12px_rgba(20,184,166,0.45)]">
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-[#0F172A] border border-teal-400/40 flex items-center justify-center text-teal-300 shrink-0">
            <Cloud className="w-5 h-5" />
          </div>
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-sm sm:text-base font-semibold text-white">
                Firebase Cloud Sync
              </h3>
              {user ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/12 border border-emerald-500/35 text-[11px] font-medium text-[#10B981]">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Connected</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-[11px] font-medium text-slate-300">
                  <span>Local only</span>
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 truncate">
              {user
                ? `Signed in as ${user.email || user.displayName || user.uid}`
                : 'Sign in with Google to sync scheduled posts, platform handles, and settings to Firestore.'}
            </p>
          </div>
        </div>

        {user ? (
          <button
            type="button"
            onClick={onSignOut}
            disabled={authBusy}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign out</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onSignIn}
            disabled={authBusy}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-brand-gradient bg-brand-gradient-hover text-xs sm:text-sm font-semibold text-white inline-flex items-center justify-center gap-2 shadow-md shrink-0 transition-all disabled:opacity-60"
          >
            {authBusy ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <LogIn className="w-4 h-4" />
            )}
            <span>{authBusy ? 'Connecting...' : 'Sign in with Google'}</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {accounts.map((account) => {
          const isBusy = busyPlatform === account.id;
          const isEditingHandle = editingHandleId === account.id;

          return (
            <div
              key={account.id}
              className="rounded-2xl border border-slate-700/75 surface-card p-4 sm:p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-[#0F172A] border border-slate-700/80 flex items-center justify-center shrink-0">
                      <PlatformLogo platformId={account.id} className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-display text-base font-semibold text-white truncate">
                        {account.name}
                      </h3>
                      <p className="text-xs text-slate-400 truncate">
                        {account.audienceLabel}
                      </p>
                    </div>
                  </div>

                  {account.connected ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/12 border border-emerald-500/35 text-[11px] font-medium text-[#10B981] shrink-0">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Connected</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-[11px] font-medium text-slate-400 shrink-0">
                      <span>Offline</span>
                    </span>
                  )}
                </div>

                {/* Channel Handle */}
                <div className="rounded-xl bg-[#0F172A]/80 border border-slate-800 p-3 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-400">Channel / Page</span>
                    {!isEditingHandle && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingHandleId(account.id);
                          setDraftHandle(account.handle);
                        }}
                        className="text-[11px] text-teal-300 hover:text-teal-200 inline-flex items-center gap-1 px-1.5 py-0.5 rounded"
                      >
                        <Pencil className="w-3 h-3" />
                        <span>Edit</span>
                      </button>
                    )}
                  </div>

                  {isEditingHandle ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={draftHandle}
                        onChange={(e) => setDraftHandle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveHandle(account);
                        }}
                        className="flex-1 min-w-0 min-h-[36px] px-2.5 py-1 rounded-lg bg-[#1E293B] border border-slate-700 text-xs text-white focus:outline-none focus:border-teal-400"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveHandle(account)}
                        className="min-h-[36px] px-3 rounded-lg bg-brand-gradient text-xs font-semibold text-white"
                      >
                        Save
                      </button>
                    </div>
                  ) : (
                    <p className="text-sm font-medium text-slate-100 truncate">{account.handle}</p>
                  )}
                </div>

                {/* Metadata & Scopes */}
                <div className="space-y-1.5 text-xs text-slate-400">
                  <div className="flex items-center justify-between gap-2">
                    <span>Stream Format</span>
                    <span className="text-slate-200 font-medium">{account.defaultFormat}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span>OAuth Status</span>
                    <span className="text-slate-300">{account.lastSyncedAt}</span>
                  </div>
                  <div className="pt-1">
                    <span className="text-[11px] text-slate-400 block mb-1">Authorized Scopes</span>
                    <p className="font-mono-tabular text-[11px] text-teal-300/90 truncate">
                      {account.scopes.join(' · ')}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void handleToggleConnection(account)}
                  className={`flex-1 min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                    account.connected
                      ? 'bg-slate-800/90 hover:bg-rose-500/15 border border-slate-700 hover:border-rose-500/40 text-slate-200 hover:text-rose-200'
                      : 'bg-brand-gradient bg-brand-gradient-hover text-white shadow-sm'
                  }`}
                >
                  {isBusy ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : account.connected ? (
                    <Unlink className="w-4 h-4" />
                  ) : (
                    <Link2 className="w-4 h-4" />
                  )}
                  <span>{account.connected ? 'Disconnect' : 'Connect OAuth'}</span>
                </button>

                {account.connected && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleSync(account)}
                    aria-label={`Sync ${account.name} permissions`}
                    title="Refresh OAuth session"
                    className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-slate-200 flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
                  >
                    <RefreshCw className={`w-4 h-4 ${isBusy ? 'animate-spin' : ''}`} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Developer Service Readiness Note */}
      <div className="rounded-2xl border border-slate-800 surface-card p-4 sm:p-5 space-y-2">
        <div className="flex items-center gap-2 text-sm font-display font-semibold text-white">
          <Code2 className="w-4 h-4 text-teal-300" />
          <span>Backend Service Adapters Ready</span>
        </div>
        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
          OAuth tokens and platform secrets stay server-side. Connect your backend endpoints directly to{' '}
          <span className="font-mono-tabular text-teal-300">uploadToYouTube()</span>,{' '}
          <span className="font-mono-tabular text-teal-300">uploadToInstagram()</span>, and{' '}
          <span className="font-mono-tabular text-teal-300">uploadToFacebook()</span> in the platform service layer.
        </p>
      </div>
    </div>
  );
}

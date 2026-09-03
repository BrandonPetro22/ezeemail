import React from 'react';
import {
  Inbox,
  Star,
  Receipt,
  Newspaper,
  Archive,
  Send,
  Trash2,
  Sparkles,
  Sliders,
  PenSquare,
  Layers,
  ChevronDown,
  ShieldCheck,
  Plus,
  SlidersHorizontal,
  Folder,
  Zap,
  Monitor,
} from 'lucide-react';
import { EmailAccount, MailFolder, CustomFolder, CustomizationSettings } from '../types';

interface SidebarProps {
  accounts: EmailAccount[];
  selectedAccountId: string;
  onSelectAccount: (id: string) => void;
  selectedFolder: MailFolder;
  onSelectFolder: (folder: MailFolder) => void;
  unreadCount: number;
  flaggedCount: number;
  receiptsCount: number;
  newslettersCount: number;
  onOpenCompose: () => void;
  onOpenCleanupAgent: () => void;
  onOpenRulesEngine: () => void;
  onOpenAddAccount: () => void;
  onOpenCustomization: () => void;
  onOpenDesktopInstall?: () => void;
  cleanupProposalsCount: number;
  activeRulesCount: number;
  customization: CustomizationSettings;
  customFolderCounts?: Record<string, number>;
}

export const Sidebar: React.FC<SidebarProps> = ({
  accounts,
  selectedAccountId,
  onSelectAccount,
  selectedFolder,
  onSelectFolder,
  unreadCount,
  flaggedCount,
  receiptsCount,
  newslettersCount,
  onOpenCompose,
  onOpenCleanupAgent,
  onOpenRulesEngine,
  onOpenAddAccount,
  onOpenCustomization,
  onOpenDesktopInstall,
  cleanupProposalsCount,
  activeRulesCount,
  customization,
  customFolderCounts = {},
}) => {
  const visibleCustomFolders = (customization?.customFolders || []).filter((f) => f.isVisible);
  const isUninhibited = customization?.enabledFunctions?.uninhibitedMode;

  return (
    <aside
      id="app-sidebar"
      className="w-64 h-full bg-white/40 backdrop-blur-xl border-r border-white/50 flex flex-col justify-between select-none flex-shrink-0"
    >
      {/* Top Header & Navigation */}
      <div className="p-4 space-y-4 overflow-y-auto hide-scroll flex-1">
        {/* App Branding & Status */}
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 text-white flex items-center justify-center shadow-md shadow-indigo-200 flex-shrink-0">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-extrabold text-slate-900 tracking-tight">
                  EZEEMAIL
                </span>
                <span className="text-[9px] font-bold bg-indigo-100 text-indigo-800 px-1.5 py-0.2 rounded-md">
                  PRO
                </span>
              </div>
              <div className="text-[10px] text-slate-500 font-medium flex items-center gap-1.5">
                <span className="smart-dot" />
                <span>{accounts.length} inboxes synced</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenCustomization}
            className="p-1.5 text-slate-400 hover:text-slate-800 hover:bg-white/60 rounded-xl transition-colors"
            title="Customize themes and mailbox sections"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>

        {/* Primary Compose Button */}
        <button
          id="compose-email-btn"
          type="button"
          onClick={onOpenCompose}
          className="w-full py-2.5 px-3 bg-white/80 hover:bg-white text-indigo-950 font-semibold text-xs rounded-xl border border-white/80 shadow-xs flex items-center justify-center gap-2 transition-all hover:shadow-sm backdrop-blur-xs"
        >
          <PenSquare className="w-4 h-4 text-indigo-600" />
          <span>New Message</span>
        </button>

        {/* Accounts / Unified Selector */}
        <div className="space-y-1">
          <div className="px-2 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center justify-between">
            <span>Inboxes</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onOpenAddAccount}
                className="p-0.5 hover:text-indigo-600 hover:bg-white/60 rounded transition-colors"
                title="Connect another email account"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              <Layers className="w-3 h-3 text-slate-400" />
            </div>
          </div>

          <div className="space-y-0.5">
            {accounts.map((account) => {
              const isSelected = selectedAccountId === account.id;
              return (
                <button
                  key={account.id}
                  id={`account-btn-${account.id}`}
                  type="button"
                  onClick={() => onSelectAccount(account.id)}
                  className={`w-full px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center justify-between transition-colors ${
                    isSelected
                      ? 'bg-white/80 text-indigo-950 font-semibold shadow-xs border border-white/90 backdrop-blur-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/40'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <span
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ backgroundColor: account.color }}
                    />
                    <span className="truncate">{account.name}</span>
                  </div>
                  {account.unreadCount > 0 && (
                    <span className="text-[11px] font-bold text-indigo-700 bg-white/90 px-1.5 py-0.2 rounded-full border border-indigo-100/60 shadow-2xs">
                      {account.unreadCount}
                    </span>
                  )}
                </button>
              );
            })}

            <button
              type="button"
              onClick={onOpenAddAccount}
              className="w-full px-2.5 py-1.5 text-[11px] text-indigo-600 hover:text-indigo-800 font-semibold hover:bg-white/50 rounded-lg flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-3 h-3" />
              <span>Connect Mail Account...</span>
            </button>
          </div>
        </div>

        {/* Standard Folders */}
        <div className="space-y-1">
          <div className="px-2 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Mailboxes
          </div>

          <div className="space-y-0.5">
            {/* Inbox */}
            <button
              id="folder-inbox-btn"
              type="button"
              onClick={() => onSelectFolder('inbox')}
              className={`w-full px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center justify-between transition-colors ${
                selectedFolder === 'inbox'
                  ? 'bg-white/80 text-indigo-950 font-semibold shadow-xs border border-white/90 backdrop-blur-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/40'
              }`}
            >
              <div className="flex items-center gap-2">
                <Inbox className="w-4 h-4 text-indigo-600" />
                <span>Inbox</span>
              </div>
              {unreadCount > 0 && (
                <span className="text-[11px] font-bold text-indigo-700 bg-white/90 px-1.5 py-0.2 rounded-full border border-indigo-100/60 shadow-2xs">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* VIP / Starred */}
            <button
              id="folder-vip-btn"
              type="button"
              onClick={() => onSelectFolder('vip')}
              className={`w-full px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center justify-between transition-colors ${
                selectedFolder === 'vip'
                  ? 'bg-white/80 text-indigo-950 font-semibold shadow-xs border border-white/90 backdrop-blur-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/40'
              }`}
            >
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                <span>VIP & Flagged</span>
              </div>
              {flaggedCount > 0 && (
                <span className="text-[11px] text-slate-500 font-medium">
                  {flaggedCount}
                </span>
              )}
            </button>

            {/* Receipts */}
            <button
              id="folder-receipts-btn"
              type="button"
              onClick={() => onSelectFolder('receipts')}
              className={`w-full px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center justify-between transition-colors ${
                selectedFolder === 'receipts'
                  ? 'bg-white/80 text-indigo-950 font-semibold shadow-xs border border-white/90 backdrop-blur-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/40'
              }`}
            >
              <div className="flex items-center gap-2">
                <Receipt className="w-4 h-4 text-emerald-600" />
                <span>Receipts</span>
              </div>
              {receiptsCount > 0 && (
                <span className="text-[11px] text-slate-500 font-medium">
                  {receiptsCount}
                </span>
              )}
            </button>

            {/* Newsletters */}
            <button
              id="folder-newsletters-btn"
              type="button"
              onClick={() => onSelectFolder('newsletters')}
              className={`w-full px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center justify-between transition-colors ${
                selectedFolder === 'newsletters'
                  ? 'bg-white/80 text-indigo-950 font-semibold shadow-xs border border-white/90 backdrop-blur-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/40'
              }`}
            >
              <div className="flex items-center gap-2">
                <Newspaper className="w-4 h-4 text-purple-600" />
                <span>Newsletters</span>
              </div>
              {newslettersCount > 0 && (
                <span className="text-[11px] text-slate-500 font-medium">
                  {newslettersCount}
                </span>
              )}
            </button>

            {/* Archive */}
            <button
              id="folder-archive-btn"
              type="button"
              onClick={() => onSelectFolder('archive')}
              className={`w-full px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center justify-between transition-colors ${
                selectedFolder === 'archive'
                  ? 'bg-white/80 text-indigo-950 font-semibold shadow-xs border border-white/90 backdrop-blur-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/40'
              }`}
            >
              <div className="flex items-center gap-2">
                <Archive className="w-4 h-4 text-slate-400" />
                <span>Archive</span>
              </div>
            </button>

            {/* Sent */}
            <button
              id="folder-sent-btn"
              type="button"
              onClick={() => onSelectFolder('sent')}
              className={`w-full px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center justify-between transition-colors ${
                selectedFolder === 'sent'
                  ? 'bg-white/80 text-indigo-950 font-semibold shadow-xs border border-white/90 backdrop-blur-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/40'
              }`}
            >
              <div className="flex items-center gap-2">
                <Send className="w-4 h-4 text-slate-400" />
                <span>Sent</span>
              </div>
            </button>

            {/* Trash */}
            <button
              id="folder-trash-btn"
              type="button"
              onClick={() => onSelectFolder('trash')}
              className={`w-full px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center justify-between transition-colors ${
                selectedFolder === 'trash'
                  ? 'bg-white/80 text-indigo-950 font-semibold shadow-xs border border-white/90 backdrop-blur-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/40'
              }`}
            >
              <div className="flex items-center gap-2">
                <Trash2 className="w-4 h-4 text-slate-400" />
                <span>Trash</span>
              </div>
            </button>
          </div>
        </div>

        {/* Custom User Folders & Sections */}
        {visibleCustomFolders.length > 0 && (
          <div className="space-y-1">
            <div className="px-2 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center justify-between">
              <span>Custom Sections</span>
              <button
                type="button"
                onClick={onOpenCustomization}
                className="hover:text-indigo-600"
                title="Manage Custom Sections"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-0.5">
              {visibleCustomFolders.map((folder) => {
                const isSelected = selectedFolder === folder.name.toLowerCase() || selectedFolder === folder.id;
                const count = customFolderCounts[folder.id] || customFolderCounts[folder.name.toLowerCase()] || 0;

                return (
                  <button
                    key={folder.id}
                    type="button"
                    onClick={() => onSelectFolder(folder.name.toLowerCase())}
                    className={`w-full px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center justify-between transition-colors ${
                      isSelected
                        ? 'bg-white/80 text-indigo-950 font-semibold shadow-xs border border-white/90 backdrop-blur-sm'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-white/40'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <span
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: folder.color }}
                      />
                      <span className="truncate">{folder.name}</span>
                    </div>
                    {count > 0 && (
                      <span className="text-[11px] text-slate-500 font-medium">
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* AI Workflow Automation Hub */}
        {customization?.enabledFunctions?.aiAgent && (
          <div className="space-y-1 pt-1">
            <div className="px-2 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center justify-between">
              <span>AI Command Hub</span>
              <Sparkles className="w-3 h-3 text-indigo-500" />
            </div>

            <div className="space-y-1">
              {/* AI Inbox Agent & Cleanup */}
              <button
                id="ai-agent-cleanup-hub-btn"
                type="button"
                onClick={onOpenCleanupAgent}
                className="w-full px-2.5 py-2 rounded-xl text-xs font-medium ai-pill border border-indigo-200/60 text-indigo-950 hover:bg-white/70 transition-all flex items-center justify-between text-left group backdrop-blur-xs shadow-2xs"
              >
                <div className="flex items-center gap-2">
                  <div className="p-1 rounded-lg bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 text-white shadow-2xs">
                    <Sparkles className="w-3 h-3" />
                  </div>
                  <div>
                    <div className="font-semibold text-indigo-950 leading-none mb-0.5 flex items-center gap-1">
                      <span>AI Commander</span>
                      {isUninhibited && (
                        <span className="text-[8px] font-black bg-amber-200 text-amber-900 px-1 rounded">
                          DIRECT
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-indigo-700">
                      Uninhibited Triage & Actions
                    </div>
                  </div>
                </div>
                {cleanupProposalsCount > 0 && (
                  <span className="text-[10px] font-bold text-white bg-indigo-600 px-1.5 py-0.5 rounded-full shadow-2xs">
                    {cleanupProposalsCount}
                  </span>
                )}
              </button>

              {/* Automation Rules */}
              {customization?.enabledFunctions?.rulesEngine && (
                <button
                  id="outlook-rules-engine-btn"
                  type="button"
                  onClick={onOpenRulesEngine}
                  className="w-full px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-white/40 transition-colors flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <Sliders className="w-3.5 h-3.5 text-slate-500" />
                    <span>Automation Rules</span>
                  </div>
                  <span className="text-[10px] text-slate-600 font-semibold bg-white/70 px-1.5 py-0.2 rounded-full border border-white/60">
                    {activeRulesCount} active
                  </span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Footer Information */}
      <div className="p-2.5 border-t border-white/50 bg-white/20 backdrop-blur-xs space-y-1.5">
        {onOpenDesktopInstall && (
          <button
            id="install-desktop-app-btn"
            type="button"
            onClick={onOpenDesktopInstall}
            className="w-full py-1.5 px-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 hover:from-indigo-500/20 hover:to-purple-500/20 text-indigo-950 dark:text-indigo-200 border border-indigo-200/50 flex items-center justify-between transition-all"
          >
            <div className="flex items-center gap-1.5">
              <Monitor className="w-3.5 h-3.5 text-indigo-600" />
              <span>Install Desktop App</span>
            </div>
            <span className="text-[9px] uppercase tracking-wider font-bold bg-indigo-600 text-white px-1.5 py-0.2 rounded-md">
              PWA
            </span>
          </button>
        )}

        <div className="flex items-center justify-between pt-0.5 text-[11px] text-slate-500">
          <button
            type="button"
            onClick={onOpenCustomization}
            className="flex items-center gap-1.5 text-slate-600 hover:text-indigo-900 font-medium transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
            <span>Customize</span>
          </button>
          <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-full border border-emerald-200/60">
            Zero-Knowledge
          </span>
        </div>
      </div>
    </aside>
  );
};

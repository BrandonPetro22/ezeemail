import React, { useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  CheckSquare,
  Square,
  Archive,
  Trash2,
  Mail,
  Sparkles,
  Inbox,
  Filter,
  X,
} from 'lucide-react';
import { Email, FilterTab, MailFolder } from '../types';
import { SwipeableEmailItem } from './SwipeableEmailItem';

interface EmailListPaneProps {
  emails: Email[];
  selectedEmail: Email | null;
  onSelectEmail: (email: Email) => void;
  onToggleRead: (id: string, e: React.MouseEvent) => void;
  onToggleFlag: (id: string, e: React.MouseEvent) => void;
  onArchive: (id: string, e?: React.MouseEvent) => void;
  onDelete: (id: string, e?: React.MouseEvent) => void;
  onBatchArchive: (ids: string[]) => void;
  onBatchDelete: (ids: string[]) => void;
  onBatchMarkRead: (ids: string[]) => void;
  currentFolder: MailFolder;
  folderTitle: string;
}

export const EmailListPane: React.FC<EmailListPaneProps> = ({
  emails,
  selectedEmail,
  onSelectEmail,
  onToggleRead,
  onToggleFlag,
  onArchive,
  onDelete,
  onBatchArchive,
  onBatchDelete,
  onBatchMarkRead,
  currentFolder,
  folderTitle,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<FilterTab>('focused');
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [checkedEmailIds, setCheckedEmailIds] = useState<string[]>([]);
  const [filterUrgentOnly, setFilterUrgentOnly] = useState(false);

  // Filter emails based on search query, tabs, and urgency toggle
  const filteredEmails = emails.filter((email) => {
    // Search query matches subject, sender, body, category
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matches =
        email.subject.toLowerCase().includes(q) ||
        email.sender.toLowerCase().includes(q) ||
        email.senderEmail.toLowerCase().includes(q) ||
        email.body.toLowerCase().includes(q) ||
        email.category.toLowerCase().includes(q);
      if (!matches) return false;
    }

    // Urgent filter
    if (filterUrgentOnly && email.urgency !== 'urgent') {
      return false;
    }

    // Outlook style tab filtering:
    // Focused: Primary work, personal, action required, flagged
    // Other: Promotions, automated newsletters, background updates
    if (activeTab === 'focused') {
      return email.category === 'Primary' || email.isFlagged || email.urgency === 'urgent';
    } else if (activeTab === 'other') {
      return email.category !== 'Primary' && !email.isFlagged && email.urgency !== 'urgent';
    } else if (activeTab === 'unread') {
      return !email.isRead;
    } else if (activeTab === 'flagged') {
      return email.isFlagged;
    }

    return true; // 'all'
  });

  const toggleCheck = (id: string) => {
    setCheckedEmailIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (checkedEmailIds.length === filteredEmails.length) {
      setCheckedEmailIds([]);
    } else {
      setCheckedEmailIds(filteredEmails.map((e) => e.id));
    }
  };

  return (
    <div
      id="email-list-pane"
      className="w-80 md:w-96 h-full bg-white/30 backdrop-blur-lg border-r border-white/50 flex flex-col flex-shrink-0 select-none overflow-hidden"
    >
      {/* Top Search & Filter Bar */}
      <div className="p-3.5 border-b border-white/50 bg-white/40 backdrop-blur-md space-y-2.5">
        {/* Search input with clean Apple Mail style */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            id="email-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search messages, contacts, receipts..."
            className="w-full pl-9 pr-8 py-1.5 text-xs bg-white/70 border border-white/80 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 backdrop-blur-xs transition-colors shadow-2xs"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Outlook-style Segmented View Tabs */}
        <div className="flex items-center justify-between gap-1">
          <div className="flex items-center p-0.5 bg-white/60 rounded-xl border border-white/70 text-xs backdrop-blur-xs shadow-2xs">
            <button
              id="tab-focused-btn"
              type="button"
              onClick={() => setActiveTab('focused')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'focused'
                  ? 'bg-white text-indigo-950 shadow-xs border border-white/80'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Focused
            </button>
            <button
              id="tab-other-btn"
              type="button"
              onClick={() => setActiveTab('other')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'other'
                  ? 'bg-white text-indigo-950 shadow-xs border border-white/80'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Other
            </button>
            <button
              id="tab-all-btn"
              type="button"
              onClick={() => setActiveTab('all')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'all'
                  ? 'bg-white text-indigo-950 shadow-xs border border-white/80'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              All
            </button>
          </div>

          {/* Quick Filter Pill: Urgent Only */}
          <button
            id="filter-urgent-toggle-btn"
            type="button"
            onClick={() => setFilterUrgentOnly(!filterUrgentOnly)}
            className={`px-2.5 py-1 text-xs font-medium rounded-xl border transition-colors flex items-center gap-1 shadow-2xs backdrop-blur-xs ${
              filterUrgentOnly
                ? 'bg-rose-500/15 text-rose-700 border-rose-300 font-semibold'
                : 'bg-white/70 text-slate-600 border-white/80 hover:bg-white'
            }`}
            title="Show only emails with urgent deadlines"
          >
            <Sparkles className="w-3 h-3 text-amber-500" />
            <span>Urgent</span>
          </button>

          {/* Multi-select toggle */}
          <button
            id="batch-select-mode-btn"
            type="button"
            onClick={() => {
              setIsSelectMode(!isSelectMode);
              setCheckedEmailIds([]);
            }}
            className={`p-1.5 rounded-xl border transition-colors shadow-2xs backdrop-blur-xs ${
              isSelectMode
                ? 'bg-indigo-50 text-indigo-700 border-indigo-300'
                : 'text-slate-500 bg-white/70 border-white/80 hover:bg-white'
            }`}
            title={isSelectMode ? 'Exit select mode' : 'Select multiple emails'}
          >
            <CheckSquare className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Batch Actions Bar (when in select mode) */}
        {isSelectMode && (
          <div className="pt-1.5 flex items-center justify-between border-t border-white/60 text-xs animate-in fade-in duration-150">
            <button
              type="button"
              onClick={handleSelectAll}
              className="text-xs font-medium text-slate-700 hover:text-slate-900 flex items-center gap-1"
            >
              {checkedEmailIds.length === filteredEmails.length && filteredEmails.length > 0 ? (
                <CheckSquare className="w-3.5 h-3.5 text-indigo-600" />
              ) : (
                <Square className="w-3.5 h-3.5 text-slate-400" />
              )}
              <span>
                {checkedEmailIds.length > 0
                  ? `${checkedEmailIds.length} selected`
                  : 'Select All'}
              </span>
            </button>

            {checkedEmailIds.length > 0 && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    onBatchMarkRead(checkedEmailIds);
                    setCheckedEmailIds([]);
                  }}
                  className="p-1 text-slate-600 hover:text-slate-900 hover:bg-white/60 rounded-lg"
                  title="Mark read"
                >
                  <Mail className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onBatchArchive(checkedEmailIds);
                    setCheckedEmailIds([]);
                  }}
                  className="p-1 text-slate-600 hover:text-slate-900 hover:bg-white/60 rounded-lg"
                  title="Archive selected"
                >
                  <Archive className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onBatchDelete(checkedEmailIds);
                    setCheckedEmailIds([]);
                  }}
                  className="p-1 text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg"
                  title="Delete selected"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Gesture Instruction Bar (Subtle hint for swipe) */}
      <div className="px-4 py-1.5 bg-white/20 backdrop-blur-xs border-b border-white/40 flex items-center justify-between text-[10px] text-slate-500 font-medium">
        <span>{folderTitle}</span>
        <span className="text-slate-500 flex items-center gap-1">
          <span>Swipe: → Read | ← Archive</span>
        </span>
      </div>

      {/* Email List Scroll Container */}
      <div
        id="email-items-scroll-list"
        className="flex-1 overflow-y-auto divide-y divide-white/40 hide-scroll"
      >
        {filteredEmails.length > 0 ? (
          filteredEmails.map((email) => (
            <SwipeableEmailItem
              key={email.id}
              email={email}
              isSelected={selectedEmail?.id === email.id}
              onSelect={onSelectEmail}
              onToggleRead={onToggleRead}
              onToggleFlag={onToggleFlag}
              onArchive={onArchive}
              onDelete={onDelete}
              isSelectMode={isSelectMode}
              isChecked={checkedEmailIds.includes(email.id)}
              onToggleCheck={toggleCheck}
            />
          ))
        ) : (
          <div className="p-8 text-center text-slate-400 space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-white/60 backdrop-blur-xs mx-auto flex items-center justify-center text-slate-400 shadow-xs border border-white/70">
              <Inbox className="w-6 h-6" />
            </div>
            <p className="text-xs font-semibold text-slate-700">No emails found</p>
            <p className="text-[11px] text-slate-500 max-w-xs mx-auto">
              {searchQuery
                ? `No results matching "${searchQuery}". Try a different keyword.`
                : 'This mailbox view is completely clear!'}
            </p>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-xs text-indigo-600 hover:underline font-medium pt-1"
              >
                Clear search
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import {
  Minimize2,
  Archive,
  Trash2,
  Star,
  Sparkles,
  Reply,
  Send,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
} from 'lucide-react';
import { Email } from '../types';

interface DistractionFreeViewProps {
  email: Email;
  onClose: () => void;
  onArchive: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleFlag: (id: string, e: React.MouseEvent) => void;
  onNextEmail?: () => void;
  onPrevEmail?: () => void;
  onSendReply: (emailId: string, text: string) => void;
}

export const DistractionFreeView: React.FC<DistractionFreeViewProps> = ({
  email,
  onClose,
  onArchive,
  onDelete,
  onToggleFlag,
  onNextEmail,
  onPrevEmail,
  onSendReply,
}) => {
  const [fontSizeLevel, setFontSizeLevel] = useState<number>(1); // 0 = 14px, 1 = 16px, 2 = 18px
  const [themeMode, setThemeMode] = useState<'warm' | 'white' | 'dim'>('warm');
  const [showReplyBox, setShowReplyBox] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [showAiSummary, setShowAiSummary] = useState(true);

  // Keyboard shortcut listener for Esc to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'j' && onNextEmail) {
        onNextEmail();
      } else if (e.key === 'k' && onPrevEmail) {
        onPrevEmail();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onNextEmail, onPrevEmail]);

  const bgClasses =
    themeMode === 'warm'
      ? 'bg-gradient-to-br from-slate-50/95 via-indigo-50/30 to-blue-50/40 text-slate-800 backdrop-blur-3xl'
      : themeMode === 'dim'
      ? 'bg-slate-950/95 text-slate-100 backdrop-blur-3xl'
      : 'bg-white/90 text-slate-900 backdrop-blur-2xl';

  const fontSizes = ['text-[14px]', 'text-[16px]', 'text-[19px]'];

  const handleSend = () => {
    if (!replyText.trim()) return;
    onSendReply(email.id, replyText);
    setReplyText('');
    setShowReplyBox(false);
  };

  return (
    <div
      id="distraction-free-view"
      className={`fixed inset-0 z-50 flex flex-col transition-colors duration-200 ${bgClasses} animate-in fade-in duration-200`}
    >
      {/* Zen Floating Minimal Header with Glass effect */}
      <div className="h-16 px-8 flex items-center justify-between border-b border-white/40 bg-white/30 backdrop-blur-xl flex-shrink-0">
        <div className="flex items-center gap-3">
          <button
            id="exit-focus-mode-btn"
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-xl border border-white/80 bg-white/60 hover:bg-white/90 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-2xs text-slate-700"
            title="Exit Focus Mode (Esc)"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-indigo-600" />
            <span>Back to Inbox</span>
          </button>

          {/* Account badge */}
          <span className="text-xs opacity-60 font-medium">
            {email.accountName}
          </span>
        </div>

        {/* Center Nav next/prev */}
        <div className="hidden sm:flex items-center gap-1.5 text-xs opacity-75">
          <button
            type="button"
            onClick={onPrevEmail}
            disabled={!onPrevEmail}
            className="p-1 hover:opacity-100 disabled:opacity-30 rounded-lg hover:bg-white/50"
            title="Previous email (K)"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="font-medium">Navigate (J / K)</span>
          <button
            type="button"
            onClick={onNextEmail}
            disabled={!onNextEmail}
            className="p-1 hover:opacity-100 disabled:opacity-30 rounded-lg hover:bg-white/50"
            title="Next email (J)"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Right Tools: Font Size, Theme, Actions */}
        <div className="flex items-center gap-2">
          {/* Font scale buttons */}
          <div className="flex items-center border border-white/80 bg-white/60 rounded-xl p-0.5 text-xs font-mono shadow-2xs backdrop-blur-xs">
            <button
              type="button"
              onClick={() => setFontSizeLevel((p) => Math.max(0, p - 1))}
              className="px-2 py-0.5 hover:bg-white/80 rounded-lg"
              title="Decrease font size"
            >
              A-
            </button>
            <button
              type="button"
              onClick={() => setFontSizeLevel((p) => Math.min(2, p + 1))}
              className="px-2 py-0.5 hover:bg-white/80 rounded-lg"
              title="Increase font size"
            >
              A+
            </button>
          </div>

          {/* Theme mode toggle */}
          <button
            type="button"
            onClick={() =>
              setThemeMode(themeMode === 'warm' ? 'white' : themeMode === 'white' ? 'dim' : 'warm')
            }
            className="p-2 rounded-xl border border-white/80 bg-white/60 hover:bg-white/90 text-xs transition-all shadow-2xs"
            title="Switch theme"
          >
            {themeMode === 'dim' ? (
              <Sun className="w-3.5 h-3.5 text-amber-500" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-indigo-600" />
            )}
          </button>

          {/* Actions */}
          <button
            type="button"
            onClick={() => onArchive(email.id)}
            className="p-2 rounded-xl border border-white/80 bg-white/60 hover:bg-white/90 text-xs transition-all shadow-2xs"
            title="Archive (E)"
          >
            <Archive className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={(e) => onToggleFlag(email.id, e)}
            className={`p-2 rounded-xl border border-white/80 bg-white/60 hover:bg-white/90 text-xs transition-all shadow-2xs ${
              email.isFlagged ? 'text-amber-500' : ''
            }`}
            title="Flag (S)"
          >
            <Star
              className={`w-3.5 h-3.5 ${email.isFlagged ? 'fill-amber-500' : ''}`}
            />
          </button>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl border border-white/80 bg-white/60 hover:bg-white/90 text-xs transition-all shadow-2xs"
            title="Exit Focus Mode"
          >
            <Minimize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Distraction-Free Reading Container (Centered 65-75ch max width) */}
      <div className="flex-1 overflow-y-auto px-6 py-10 hide-scroll">
        <div className="max-w-[70ch] mx-auto space-y-8">
          {/* Header */}
          <div className="space-y-4 border-b border-white/50 pb-6">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-snug">
              {email.subject}
            </h1>

            <div className="flex items-center justify-between text-xs opacity-75">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm">{email.sender}</span>
                <span>&lt;{email.senderEmail}&gt;</span>
              </div>
              <span>{email.date}</span>
            </div>
          </div>

          {/* AI TL;DR Banner */}
          {email.aiSummary && showAiSummary && (
            <div
              className={`p-4 rounded-2xl border text-xs leading-relaxed backdrop-blur-md transition-all ${
                themeMode === 'dim'
                  ? 'bg-slate-900/80 border-slate-700/80 text-slate-200 shadow-xs'
                  : 'glass-card bg-white/70 border-white/80 text-slate-900 shadow-2xs'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[10px] text-indigo-700">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Executive AI Summary</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAiSummary(false)}
                  className="opacity-50 hover:opacity-100 text-xs"
                >
                  Dismiss
                </button>
              </div>
              <p className="font-medium">{email.aiSummary.summary}</p>
            </div>
          )}

          {/* Pure Distraction-Free Body */}
          <div
            className={`whitespace-pre-wrap leading-relaxed select-text font-sans ${fontSizes[fontSizeLevel]}`}
          >
            {email.body}
          </div>

          {/* Inline Reply Trigger or Composer */}
          <div className="pt-8 border-t border-white/50">
            {!showReplyBox ? (
              <button
                id="zen-reply-btn"
                type="button"
                onClick={() => setShowReplyBox(true)}
                className="px-4 py-2 text-xs font-semibold rounded-xl border border-white/80 bg-white/60 hover:bg-white/90 shadow-2xs backdrop-blur-md transition-all flex items-center gap-1.5 text-slate-800"
              >
                <Reply className="w-3.5 h-3.5 text-indigo-600" />
                <span>Write a focused reply</span>
              </button>
            ) : (
              <div className="space-y-3 animate-in fade-in duration-150">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold">Reply to {email.sender}</span>
                  <button
                    type="button"
                    onClick={() => setShowReplyBox(false)}
                    className="opacity-60 hover:opacity-100"
                  >
                    Cancel
                  </button>
                </div>
                <textarea
                  rows={4}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Type your response peacefully..."
                  className={`w-full p-3 rounded-2xl border text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-2xs ${
                    themeMode === 'dim'
                      ? 'bg-slate-900 border-slate-700 text-slate-100'
                      : 'bg-white/80 border-white/90 text-slate-800 backdrop-blur-md'
                  }`}
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleSend}
                    disabled={!replyText.trim()}
                    className="px-4 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-xs shadow-indigo-200 transition-all flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Reply</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

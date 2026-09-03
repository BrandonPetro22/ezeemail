import React, { useState } from 'react';
import {
  Archive,
  Trash2,
  Star,
  Sparkles,
  Reply,
  ReplyAll,
  Forward,
  CheckCircle2,
  Clock,
  Paperclip,
  Calendar,
  Send,
  Wand2,
  Maximize2,
  FolderInput,
  Tag,
  Loader2,
  Check,
  X,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import { Email, MailFolder } from '../types';

interface ReadingPaneProps {
  email: Email | null;
  onArchive: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleFlag: (id: string, e: React.MouseEvent) => void;
  onMoveToFolder: (id: string, folder: MailFolder) => void;
  onToggleDistractionFree: () => void;
  onSendReply: (emailId: string, replyText: string) => void;
  onUpdateEmailSummary: (emailId: string, newSummary: any) => void;
}

export const ReadingPane: React.FC<ReadingPaneProps> = ({
  email,
  onArchive,
  onDelete,
  onToggleFlag,
  onMoveToFolder,
  onToggleDistractionFree,
  onSendReply,
  onUpdateEmailSummary,
}) => {
  const [replyText, setReplyText] = useState('');
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [isDraftingAI, setIsDraftingAI] = useState(false);
  const [rsvpStatus, setRsvpStatus] = useState<'pending' | 'accepted' | 'declined' | 'tentative'>(
    email?.calendarInvite?.status || 'pending'
  );
  const [showFolderMenu, setShowFolderMenu] = useState(false);
  const [actionItemsCompleted, setActionItemsCompleted] = useState<Record<number, boolean>>({});
  const [aiDraftPrompt, setAiDraftPrompt] = useState('');
  const [showAiDraftInput, setShowAiDraftInput] = useState(false);

  if (!email) {
    return (
      <div
        id="reading-pane-empty"
        className="flex-1 h-full flex flex-col items-center justify-center p-8 text-slate-400 bg-transparent"
      >
        <div className="w-16 h-16 rounded-3xl bg-white/60 backdrop-blur-md border border-white/80 shadow-xs flex items-center justify-center mb-3">
          <Sparkles className="w-7 h-7 text-indigo-400" />
        </div>
        <p className="text-base font-semibold text-slate-700 mb-1">No conversation selected</p>
        <p className="text-xs text-slate-500 max-w-sm text-center">
          Choose an email from your unified inbox or press <kbd className="px-1.5 py-0.5 bg-white/80 border border-white/90 rounded-md text-[11px] font-mono text-indigo-700 shadow-2xs">J</kbd> / <kbd className="px-1.5 py-0.5 bg-white/80 border border-white/90 rounded-md text-[11px] font-mono text-indigo-700 shadow-2xs">K</kbd> to navigate.
        </p>
      </div>
    );
  }

  // Handle regenerating summary with server-side Gemini
  const handleRegenerateSummary = async () => {
    setIsSummarizing(true);
    try {
      const res = await fetch('/api/ai/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: email.subject,
          sender: email.sender,
          body: email.body,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        onUpdateEmailSummary(email.id, data);
      }
    } catch (err) {
      console.error('Failed to summarize email:', err);
    } finally {
      setIsSummarizing(false);
    }
  };

  // Generate smart draft with server-side Gemini
  const handleGenerateAiDraft = async (customPrompt?: string) => {
    setIsDraftingAI(true);
    try {
      const res = await fetch('/api/ai/compose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: customPrompt || aiDraftPrompt || 'Polite confirmation addressing all key points',
          replyToSubject: email.subject,
          replyToBody: email.body,
          tone: 'clear, professional and constructive',
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setReplyText(data.draft);
        setShowAiDraftInput(false);
        setAiDraftPrompt('');
      }
    } catch (err) {
      console.error('Draft error:', err);
    } finally {
      setIsDraftingAI(false);
    }
  };

  const toggleActionItem = (idx: number) => {
    setActionItemsCompleted((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleSend = () => {
    if (!replyText.trim()) return;
    onSendReply(email.id, replyText);
    setReplyText('');
  };

  const folders: { id: MailFolder; name: string }[] = [
    { id: 'inbox', name: 'Inbox' },
    { id: 'archive', name: 'Archive' },
    { id: 'receipts', name: 'Receipts & Billing' },
    { id: 'newsletters', name: 'Newsletters' },
    { id: 'trash', name: 'Trash' },
  ];

  return (
    <div
      id="reading-pane"
      className="flex-1 h-full flex flex-col bg-white/20 backdrop-blur-md overflow-hidden"
    >
      {/* Top Header Toolbar */}
      <div className="h-14 border-b border-white/50 px-6 flex items-center justify-between gap-3 bg-white/40 backdrop-blur-md flex-shrink-0">
        <div className="flex items-center gap-1">
          <button
            id="toolbar-archive-btn"
            type="button"
            onClick={() => onArchive(email.id)}
            className="p-2 text-slate-600 hover:text-indigo-900 hover:bg-white/70 rounded-xl transition-colors shadow-2xs"
            title="Archive (E)"
          >
            <Archive className="w-4 h-4" />
          </button>
          <button
            id="toolbar-delete-btn"
            type="button"
            onClick={() => onDelete(email.id)}
            className="p-2 text-slate-600 hover:text-rose-600 hover:bg-rose-50/80 rounded-xl transition-colors shadow-2xs"
            title="Delete (D)"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            id="toolbar-flag-btn"
            type="button"
            onClick={(e) => onToggleFlag(email.id, e)}
            className={`p-2 rounded-xl transition-colors shadow-2xs ${
              email.isFlagged
                ? 'text-amber-500 hover:text-amber-600 bg-amber-50/80 border border-amber-200/50'
                : 'text-slate-600 hover:text-indigo-900 hover:bg-white/70'
            }`}
            title="Flag message (S)"
          >
            <Star
              className={`w-4 h-4 ${email.isFlagged ? 'fill-amber-500' : ''}`}
            />
          </button>

          {/* Folder Move Dropdown */}
          <div className="relative">
            <button
              id="toolbar-folder-btn"
              type="button"
              onClick={() => setShowFolderMenu(!showFolderMenu)}
              className="p-2 text-slate-600 hover:text-indigo-900 hover:bg-white/70 rounded-xl transition-colors flex items-center gap-1 shadow-2xs"
              title="Move to folder"
            >
              <FolderInput className="w-4 h-4" />
            </button>
            {showFolderMenu && (
              <div className="absolute left-0 mt-1 w-48 glass-modal border border-white/80 rounded-2xl shadow-xl py-1.5 z-50 animate-in fade-in">
                <div className="px-3 py-1 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Move to folder
                </div>
                {folders.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      onMoveToFolder(email.id, f.id);
                      setShowFolderMenu(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between hover:bg-white/60 transition-colors ${
                      email.folder === f.id
                        ? 'text-indigo-700 font-semibold bg-indigo-50/70'
                        : 'text-slate-700'
                    }`}
                  >
                    <span>{f.name}</span>
                    {email.folder === f.id && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Account Indicator */}
          <span className="text-xs font-medium text-slate-700 bg-white/70 backdrop-blur-xs px-2.5 py-1 rounded-full border border-white/80 shadow-2xs flex items-center gap-1.5">
            <span
              className={`w-2 h-2 rounded-full ${
                email.accountId === 'work-outlook'
                  ? 'bg-indigo-600'
                  : email.accountId === 'personal-icloud'
                  ? 'bg-blue-500'
                  : 'bg-teal-500'
              }`}
            />
            {email.accountName}
          </span>

          {/* Distraction-Free Focus Button */}
          <button
            id="distraction-free-toggle-btn"
            type="button"
            onClick={onToggleDistractionFree}
            className="px-3 py-1 text-xs font-medium text-slate-700 hover:text-indigo-950 bg-white/80 hover:bg-white border border-white/80 rounded-xl transition-all flex items-center gap-1.5 shadow-2xs backdrop-blur-xs"
            title="Distraction-Free Zen Reading (Z)"
          >
            <Maximize2 className="w-3.5 h-3.5 text-indigo-600" />
            <span>Focus Mode</span>
          </button>
        </div>
      </div>

      {/* Main Email Content Scroll Area */}
      <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6 hide-scroll">
        {/* Email Header Info */}
        <div className="border-b border-white/50 pb-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <h1
              id="email-subject-heading"
              className="text-xl font-bold text-slate-900 leading-snug tracking-tight"
            >
              {email.subject}
            </h1>
            <span className="text-xs text-slate-500 whitespace-nowrap pt-1 font-medium">
              {email.date}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-600 to-indigo-700 text-white font-semibold text-sm flex items-center justify-center shadow-md shadow-indigo-100">
                {email.avatar || email.sender.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-900">
                    {email.sender}
                  </span>
                  <span className="text-xs text-slate-500 font-mono">
                    &lt;{email.senderEmail}&gt;
                  </span>
                </div>
                <div className="text-xs text-slate-500">
                  To: <span className="text-slate-700">{email.recipient}</span>
                </div>
              </div>
            </div>

            {/* Category tag */}
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-xs font-medium text-indigo-900 bg-white/70 backdrop-blur-xs px-2.5 py-0.5 rounded-full border border-white/80 shadow-2xs">
                <Tag className="w-3 h-3 text-indigo-500" />
                {email.category}
              </span>
            </div>
          </div>
        </div>

        {/* AI Built-In Summarization & Action Items Hub */}
        <div
          id="ai-summary-card"
          className="glass-card rounded-2xl border border-white/80 p-5 shadow-xs bg-gradient-to-br from-white/70 via-indigo-50/40 to-blue-50/40 backdrop-blur-md"
        >
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white shadow-2xs">
                <Sparkles className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-bold text-indigo-950 uppercase tracking-wider">
                AI Executive Summary & Triage
              </h3>
              {email.aiSummary?.urgency === 'urgent' && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 bg-rose-50/90 px-1.5 py-0.5 rounded-lg border border-rose-200/80 shadow-2xs">
                  <AlertCircle className="w-3 h-3" />
                  Urgent Action Required
                </span>
              )}
            </div>

            <button
              id="ai-regenerate-summary-btn"
              type="button"
              onClick={handleRegenerateSummary}
              disabled={isSummarizing}
              className="text-xs font-semibold text-indigo-700 hover:text-indigo-950 hover:bg-white/80 px-2.5 py-1 rounded-xl transition-all border border-indigo-200/50 flex items-center gap-1.5 shadow-2xs disabled:opacity-50"
              title="Re-run Gemini AI analysis"
            >
              {isSummarizing ? (
                <>
                  <Loader2 className="w-3 h-3 animate-spin text-indigo-600" />
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-3 h-3 text-indigo-600" />
                  <span>Refresh AI</span>
                </>
              )}
            </button>
          </div>

          {/* 1-Sentence Capsule */}
          <p className="text-sm font-semibold text-slate-800 mb-3 leading-relaxed">
            {email.aiSummary?.summary || 'Generating executive breakdown...'}
          </p>

          {/* Key Points & Actionable To-Dos */}
          {email.aiSummary && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-indigo-100/60 text-xs">
              {/* Key Takeaways */}
              <div>
                <h4 className="font-semibold text-slate-800 mb-1.5 flex items-center gap-1.5">
                  <span className="smart-dot" />
                  <span>Key Takeaways</span>
                </h4>
                <ul className="space-y-1 text-slate-600 pl-2.5">
                  {email.aiSummary.keyPoints.map((pt, i) => (
                    <li key={i} className="list-disc list-outside leading-relaxed">
                      {pt}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Items with Checkboxes */}
              <div>
                <h4 className="font-semibold text-slate-800 mb-1.5 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Action Items & Deadlines
                </h4>
                {email.aiSummary.actionItems && email.aiSummary.actionItems.length > 0 ? (
                  <div className="space-y-1.5">
                    {email.aiSummary.actionItems.map((item, idx) => (
                      <label
                        key={idx}
                        className="flex items-start gap-2 cursor-pointer text-slate-700 hover:text-slate-900"
                      >
                        <input
                          type="checkbox"
                          checked={Boolean(actionItemsCompleted[idx])}
                          onChange={() => toggleActionItem(idx)}
                          className="mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                        />
                        <span
                          className={`leading-tight ${
                            actionItemsCompleted[idx]
                              ? 'line-through text-slate-400'
                              : 'text-slate-700'
                          }`}
                        >
                          {item}
                        </span>
                      </label>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-400 italic">No immediate action items required.</p>
                )}
              </div>
            </div>
          )}

          {/* Quick AI Replies Suggestions */}
          {email.aiSummary?.suggestedReplies && (
            <div className="mt-3 pt-2.5 border-t border-indigo-100/60 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold text-indigo-950">
                Suggested Replies:
              </span>
              {email.aiSummary.suggestedReplies.map((reply, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setReplyText(reply)}
                  className="text-xs bg-white/80 hover:bg-white text-indigo-950 border border-white/90 rounded-full px-3 py-1 transition-all shadow-2xs text-left backdrop-blur-xs"
                >
                  "{reply}"
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Outlook-Style Calendar RSVP Card (if calendar invite attached) */}
        {email.calendarInvite && (
          <div
            id="calendar-rsvp-card"
            className="glass-card rounded-2xl border border-white/80 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 backdrop-blur-md"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex flex-col items-center justify-center flex-shrink-0 shadow-xs">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-900">
                  {email.calendarInvite.eventTitle}
                </h4>
                <div className="text-xs text-slate-600 flex items-center gap-1.5 mt-0.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{email.calendarInvite.time}</span>
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  Location: {email.calendarInvite.location}
                </div>
              </div>
            </div>

            {/* RSVP Buttons */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                type="button"
                onClick={() => setRsvpStatus('accepted')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all flex items-center gap-1 shadow-2xs ${
                  rsvpStatus === 'accepted'
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white/80 text-slate-700 border-white/80 hover:bg-emerald-50 hover:text-emerald-700'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                Accept
              </button>
              <button
                type="button"
                onClick={() => setRsvpStatus('tentative')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all flex items-center gap-1 shadow-2xs ${
                  rsvpStatus === 'tentative'
                    ? 'bg-amber-600 text-white border-amber-600'
                    : 'bg-white/80 text-slate-700 border-white/80 hover:bg-amber-50 hover:text-amber-700'
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5" />
                Tentative
              </button>
              <button
                type="button"
                onClick={() => setRsvpStatus('declined')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all flex items-center gap-1 shadow-2xs ${
                  rsvpStatus === 'declined'
                    ? 'bg-rose-600 text-white border-rose-600'
                    : 'bg-white/80 text-slate-700 border-white/80 hover:bg-rose-50 hover:text-rose-700'
                }`}
              >
                <X className="w-3.5 h-3.5" />
                Decline
              </button>
            </div>
          </div>
        )}

        {/* Attachments list (if any) */}
        {email.attachments && email.attachments.length > 0 && (
          <div className="space-y-1.5">
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Paperclip className="w-3.5 h-3.5" />
              Attachments ({email.attachments.length})
            </h4>
            <div className="flex flex-wrap gap-2">
              {email.attachments.map((att, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 px-3 py-2 bg-white/70 backdrop-blur-xs border border-white/80 rounded-xl text-xs font-medium text-slate-800 hover:bg-white transition-all cursor-pointer group shadow-2xs"
                  title="Click to download/preview"
                >
                  <Paperclip className="w-4 h-4 text-slate-400 group-hover:text-indigo-600" />
                  <span>{att.name}</span>
                  <span className="text-slate-400 font-normal">({att.size})</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Formatted Distraction-Free Email Body */}
        <div
          id="email-body-content"
          className="prose prose-slate max-w-none text-slate-800 text-[15px] leading-relaxed whitespace-pre-wrap font-sans select-text pt-2"
        >
          {email.body}
        </div>

        {/* In-Line Reply Composer */}
        <div
          id="inline-reply-composer"
          className="glass-card rounded-2xl border border-white/80 p-5 mt-8 space-y-3 shadow-xs backdrop-blur-md"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Reply className="w-4 h-4 text-indigo-600" />
              <span className="text-xs font-semibold text-slate-700">
                Reply to {email.sender}
              </span>
            </div>

            <button
              id="ai-draft-assistant-btn"
              type="button"
              onClick={() => setShowAiDraftInput(!showAiDraftInput)}
              className="text-xs font-semibold text-indigo-700 hover:text-indigo-950 bg-white/80 hover:bg-white px-3 py-1.5 rounded-xl border border-white/90 transition-all flex items-center gap-1.5 shadow-2xs backdrop-blur-xs"
            >
              <Wand2 className="w-3.5 h-3.5 text-indigo-600" />
              <span>Draft with AI</span>
            </button>
          </div>

          {/* AI Drafting Prompt Bar */}
          {showAiDraftInput && (
            <div className="p-2.5 bg-indigo-50/70 border border-indigo-100 rounded-xl flex items-center gap-2 backdrop-blur-xs">
              <input
                type="text"
                value={aiDraftPrompt}
                onChange={(e) => setAiDraftPrompt(e.target.value)}
                placeholder="What should the AI reply? (e.g., 'Confirm meeting and request agenda')"
                className="flex-1 text-xs px-3 py-2 bg-white/90 border border-white rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-2xs"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleGenerateAiDraft();
                }}
              />
              <button
                type="button"
                onClick={() => handleGenerateAiDraft()}
                disabled={isDraftingAI}
                className="px-3.5 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-all disabled:opacity-50 flex items-center gap-1 flex-shrink-0 shadow-xs shadow-indigo-200"
              >
                {isDraftingAI ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  'Generate'
                )}
              </button>
            </div>
          )}

          <textarea
            id="reply-textarea"
            rows={4}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Type your reply here..."
            className="w-full text-sm p-3 bg-white/75 backdrop-blur-xs border border-white/80 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 resize-none leading-relaxed shadow-2xs"
          />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleGenerateAiDraft('Make the draft more concise and direct')}
                className="text-xs text-slate-600 hover:text-indigo-950 bg-white/60 hover:bg-white/90 border border-white/70 px-2.5 py-1 rounded-xl transition-all shadow-2xs"
                title="Tone polish"
              >
                Make Concise
              </button>
              <button
                type="button"
                onClick={() => handleGenerateAiDraft('Make the draft more formal and professional')}
                className="text-xs text-slate-600 hover:text-indigo-950 bg-white/60 hover:bg-white/90 border border-white/70 px-2.5 py-1 rounded-xl transition-all shadow-2xs"
                title="Tone polish"
              >
                Professional Tone
              </button>
            </div>

            <button
              id="send-reply-btn"
              type="button"
              onClick={handleSend}
              disabled={!replyText.trim()}
              className="px-4 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all flex items-center gap-1.5 shadow-sm shadow-indigo-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send Reply</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

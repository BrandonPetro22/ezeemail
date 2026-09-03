import React, { useState } from 'react';
import {
  X,
  Send,
  Sparkles,
  Paperclip,
  Wand2,
  Loader2,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { EmailAccount } from '../types';

interface ComposeModalProps {
  isOpen: boolean;
  onClose: () => void;
  accounts: EmailAccount[];
  onSendEmail: (email: {
    accountId: string;
    recipient: string;
    recipientEmail: string;
    subject: string;
    body: string;
  }) => void;
  initialTo?: string;
  initialSubject?: string;
  initialBody?: string;
}

export const ComposeModal: React.FC<ComposeModalProps> = ({
  isOpen,
  onClose,
  accounts,
  onSendEmail,
  initialTo = '',
  initialSubject = '',
  initialBody = '',
}) => {
  const [selectedAccountId, setSelectedAccountId] = useState(
    accounts[1]?.id || accounts[0]?.id || ''
  );
  const [recipient, setRecipient] = useState(initialTo);
  const [subject, setSubject] = useState(initialSubject);
  const [body, setBody] = useState(initialBody);
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showAiBar, setShowAiBar] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  if (!isOpen) return null;

  const handleGenerateDraft = async (tone: string = 'professional and concise') => {
    if (!aiPrompt.trim() && !subject.trim()) return;
    setIsGenerating(true);

    try {
      const res = await fetch('/api/ai/compose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: aiPrompt || `Draft email regarding: ${subject}`,
          replyToSubject: subject,
          tone,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.draft) {
          setBody(data.draft);
          setShowAiBar(false);
          setAiPrompt('');
        }
      }
    } catch (err) {
      console.error('Draft generation error:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipient.trim() || !subject.trim() || !body.trim()) return;

    onSendEmail({
      accountId: selectedAccountId,
      recipient: recipient.split('@')[0] || recipient,
      recipientEmail: recipient,
      subject,
      body,
    });

    onClose();
  };

  return (
    <div
      id="compose-modal-overlay"
      className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200"
    >
      <div
        id="compose-modal-container"
        className={`glass-modal rounded-3xl shadow-2xl border border-white/80 overflow-hidden flex flex-col transition-all backdrop-blur-xl animate-in zoom-in-95 duration-150 ${
          isExpanded
            ? 'w-full h-[92vh] max-w-4xl'
            : 'w-full max-w-2xl max-h-[85vh] h-[600px]'
        }`}
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-white/50 bg-white/40 backdrop-blur-md flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-slate-900">New Message</h3>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-white/60 rounded-xl transition-colors"
              title={isExpanded ? 'Restore size' : 'Expand window'}
            >
              {isExpanded ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </button>
            <button
              id="close-compose-modal-btn"
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-white/60 rounded-xl transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* AI Drafting Bar Toggle */}
        <div className="px-5 py-2 bg-gradient-to-r from-indigo-50/70 to-blue-50/50 backdrop-blur-xs border-b border-white/60 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-indigo-950 font-medium">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>Need help drafting?</span>
          </div>
          <button
            type="button"
            onClick={() => setShowAiBar(!showAiBar)}
            className="text-xs font-semibold text-indigo-700 hover:text-indigo-950 hover:underline flex items-center gap-1"
          >
            <Wand2 className="w-3 h-3 text-indigo-600" />
            <span>{showAiBar ? 'Hide AI drafter' : 'Draft with Gemini'}</span>
          </button>
        </div>

        {/* AI Prompt Input Bar */}
        {showAiBar && (
          <div className="p-3 bg-white/50 backdrop-blur-md border-b border-white/60 flex items-center gap-2 animate-in slide-in-from-top-2 duration-150">
            <input
              type="text"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="What do you want to write? (e.g., 'Confirm meeting at 2 PM and ask for presentation slides')"
              className="flex-1 px-3 py-1.5 text-xs bg-white/85 border border-white/90 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/20 shadow-2xs"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleGenerateDraft();
              }}
            />
            <button
              type="button"
              onClick={() => handleGenerateDraft()}
              disabled={isGenerating}
              className="px-3.5 py-1.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all disabled:opacity-50 flex items-center gap-1 flex-shrink-0 shadow-xs shadow-indigo-200"
            >
              {isGenerating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              <span>Generate Draft</span>
            </button>
          </div>
        )}

        {/* Form fields */}
        <form onSubmit={handleSend} className="flex-1 flex flex-col overflow-hidden">
          {/* Account Selector */}
          <div className="px-5 py-2 border-b border-white/40 flex items-center text-xs">
            <span className="w-16 text-slate-400 font-medium">From:</span>
            <select
              value={selectedAccountId}
              onChange={(e) => setSelectedAccountId(e.target.value)}
              className="flex-1 bg-transparent text-slate-800 font-medium focus:outline-none cursor-pointer"
            >
              {accounts
                .filter((a) => a.id !== 'all')
                .map((acc) => (
                  <option key={acc.id} value={acc.id} className="bg-white text-slate-800">
                    {acc.name} &lt;{acc.email}&gt;
                  </option>
                ))}
            </select>
          </div>

          {/* To Field */}
          <div className="px-5 py-2 border-b border-white/40 flex items-center text-xs">
            <span className="w-16 text-slate-400 font-medium">To:</span>
            <input
              id="compose-recipient-input"
              type="email"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="recipient@example.com"
              required
              className="flex-1 bg-transparent text-slate-800 placeholder-slate-400 focus:outline-none text-xs"
            />
          </div>

          {/* Subject Field */}
          <div className="px-5 py-2 border-b border-white/40 flex items-center text-xs">
            <span className="w-16 text-slate-400 font-medium">Subject:</span>
            <input
              id="compose-subject-input"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject"
              required
              className="flex-1 bg-transparent text-slate-800 font-medium placeholder-slate-400 focus:outline-none text-xs"
            />
          </div>

          {/* Email Body textarea */}
          <div className="flex-1 p-5 overflow-y-auto hide-scroll">
            <textarea
              id="compose-body-textarea"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write your email here..."
              className="w-full h-full resize-none bg-transparent text-slate-800 placeholder-slate-400 focus:outline-none text-sm leading-relaxed"
            />
          </div>

          {/* Footer toolbar */}
          <div className="px-5 py-3 border-t border-white/50 bg-white/40 backdrop-blur-md flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-white/60 rounded-xl transition-colors"
                title="Attach file"
              >
                <Paperclip className="w-4 h-4 text-indigo-600" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 rounded-xl hover:bg-white/60 transition-colors"
              >
                Discard
              </button>
              <button
                id="compose-send-btn"
                type="submit"
                className="px-4 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-xs shadow-indigo-200 transition-all flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send Message</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

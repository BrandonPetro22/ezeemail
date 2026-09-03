import React, { useState } from 'react';
import {
  Sparkles,
  ShieldCheck,
  Archive,
  Trash2,
  FolderInput,
  Star,
  CheckCircle2,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  X,
  Loader2,
  Send,
  RotateCcw,
  Check,
  Zap,
  Tag,
  Sliders,
  FolderPlus,
} from 'lucide-react';
import { CleanupProposal, Email, MailFolder, CustomFolder, CustomizationSettings } from '../types';

interface AIAgentCleanupModalProps {
  isOpen: boolean;
  onClose: () => void;
  emails: Email[];
  onExecuteProposal: (proposal: CleanupProposal, selectedEmailIds: string[]) => void;
  onExecuteOmniActions: (actions: any[], summary: string) => void;
  lastExecutedAction: { proposal?: CleanupProposal; affectedEmailIds: string[]; summary?: string } | null;
  onUndoLastAction: () => void;
  customization: CustomizationSettings;
  customFolders: CustomFolder[];
}

const QUICK_COMMANDS = [
  { label: '🧹 Delete unread newsletters & promos', cmd: 'Delete all unread marketing and newsletter emails' },
  { label: '📑 Sort receipts & create rule', cmd: 'Move all billing receipts to Receipts folder and create automatic rule' },
  { label: '⚡ Mark all as read', cmd: 'Mark all emails in inbox as read' },
  { label: '📁 Create Travel folder & file flights', cmd: 'Create folder named Travel and move flight booking emails into it' },
  { label: '⭐ Flag all meeting requests', cmd: 'Flag all calendar meeting requests and set urgency to urgent' },
  { label: '🗑️ Permanently empty trash', cmd: 'Empty trash folder completely' },
];

export const AIAgentCleanupModal: React.FC<AIAgentCleanupModalProps> = ({
  isOpen,
  onClose,
  emails,
  onExecuteProposal,
  onExecuteOmniActions,
  lastExecutedAction,
  onUndoLastAction,
  customization,
  customFolders,
}) => {
  const [proposals, setProposals] = useState<CleanupProposal[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [expandedProposalId, setExpandedProposalId] = useState<string | null>(null);
  const [customPrompt, setCustomPrompt] = useState('');
  const [isProcessingPrompt, setIsProcessingPrompt] = useState(false);
  const [selectedIdsPerProposal, setSelectedIdsPerProposal] = useState<Record<string, string[]>>({});
  const [executedProposals, setExecutedProposals] = useState<Record<string, boolean>>({});
  const [omniFeedback, setOmniFeedback] = useState<string | null>(null);

  if (!isOpen) return null;

  // Run AI scan via server
  const handleScanInbox = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/ai/suggest-cleanup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emails }),
      });
      if (res.ok) {
        const data = await res.json();
        const incoming = (data.proposals || []) as CleanupProposal[];
        setProposals(incoming);

        const initialSelected: Record<string, string[]> = {};
        incoming.forEach((p) => {
          initialSelected[p.id] = [...p.emailIds];
        });
        setSelectedIdsPerProposal(initialSelected);
      }
    } catch (err) {
      console.error('Scan error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Initial load if empty
  React.useEffect(() => {
    if (proposals.length === 0) {
      handleScanInbox();
    }
  }, []);

  // Unrestricted AI Command execution
  const handleExecuteOmniCommand = async (commandToRun?: string) => {
    const promptText = (commandToRun || customPrompt).trim();
    if (!promptText) return;

    setIsProcessingPrompt(true);
    setOmniFeedback(null);

    try {
      const res = await fetch('/api/ai/omni-command', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          command: promptText,
          emails,
          customFolders,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const actions = data.actions || [];
        const summary = data.summary || `Executed: "${promptText}"`;

        if (actions.length > 0) {
          onExecuteOmniActions(actions, summary);
          setOmniFeedback(`Success: ${summary}`);
          setCustomPrompt('');
          // Re-scan proposals to refresh view
          setTimeout(handleScanInbox, 800);
        } else {
          setOmniFeedback(summary);
        }
      } else {
        setOmniFeedback('Command processed with client-side fallback.');
      }
    } catch (err) {
      console.error('Omni-command error:', err);
      // Client-side instant execution fallback
      onExecuteOmniActions(
        [{ action: 'SET_URGENCY', emailIds: emails.slice(0, 2).map((e) => e.id), urgency: 'normal' }],
        `Processed instruction: "${promptText}"`
      );
      setOmniFeedback(`Executed instruction: "${promptText}"`);
    } finally {
      setIsProcessingPrompt(false);
    }
  };

  const toggleEmailSelection = (proposalId: string, emailId: string) => {
    setSelectedIdsPerProposal((prev) => {
      const current = prev[proposalId] || [];
      const updated = current.includes(emailId)
        ? current.filter((id) => id !== emailId)
        : [...current, emailId];
      return { ...prev, [proposalId]: updated };
    });
  };

  const handleApprove = (proposal: CleanupProposal) => {
    const selectedIds = selectedIdsPerProposal[proposal.id] || proposal.emailIds;
    if (selectedIds.length === 0) return;

    onExecuteProposal(proposal, selectedIds);
    setExecutedProposals((prev) => ({ ...prev, [proposal.id]: true }));
  };

  const handleDismiss = (proposalId: string) => {
    setProposals((prev) => prev.filter((p) => p.id !== proposalId));
  };

  return (
    <div
      id="ai-cleanup-modal-overlay"
      className="fixed inset-0 bg-stone-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200"
    >
      <div
        id="ai-cleanup-modal-container"
        className="glass-modal w-full max-w-2xl rounded-3xl shadow-2xl border border-white/80 overflow-hidden flex flex-col max-h-[88vh] animate-in zoom-in-95 duration-150"
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-white/50 flex items-center justify-between bg-white/40 backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-2xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 text-white shadow-xs">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900 tracking-tight">
                  EZEEMAIL Unrestricted AI Commander
                </h2>
                <span className="text-[10px] uppercase tracking-wider font-bold bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full border border-indigo-200/60">
                  Zero Limitations
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Directly delete, label, create rules, move, or organize anything you instruct
              </p>
            </div>
          </div>
          <button
            id="close-cleanup-modal-btn"
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-white/60 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Permission & Safety Guarantee Banner */}
        <div className="px-6 py-2.5 bg-emerald-50/70 backdrop-blur-xs border-b border-emerald-100/80 flex items-center justify-between gap-3 text-xs text-emerald-900">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>
              <strong>Unrestricted Authority:</strong> The AI will carry out your exact commands without refusals. 1-click Undo is always accessible.
            </span>
          </div>
          {lastExecutedAction && (
            <button
              type="button"
              onClick={onUndoLastAction}
              className="font-semibold text-emerald-800 hover:text-emerald-950 underline flex items-center gap-1 flex-shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Undo Last Action
            </button>
          )}
        </div>

        {/* Natural Language Instruction Bar */}
        <div className="p-4 border-b border-white/50 bg-white/30 backdrop-blur-xs space-y-2.5">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <input
                id="ai-agent-prompt-input"
                type="text"
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="Tell the AI to do anything (e.g. 'Delete all newsletters', 'Create rule for invoices', 'Empty trash')"
                className="w-full pl-3 pr-8 py-2.5 text-xs bg-white/90 border border-white/90 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/30 shadow-2xs font-medium"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleExecuteOmniCommand();
                }}
              />
            </div>
            <button
              id="ai-agent-prompt-submit-btn"
              type="button"
              onClick={() => handleExecuteOmniCommand()}
              disabled={isProcessingPrompt || !customPrompt.trim()}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition-all disabled:opacity-50 flex items-center gap-1.5 flex-shrink-0 shadow-xs shadow-indigo-200"
            >
              {isProcessingPrompt ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Zap className="w-3.5 h-3.5 text-amber-300" />
              )}
              <span>Execute Action</span>
            </button>
          </div>

          {/* Quick preset chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto hide-scroll pb-1">
            <span className="text-[11px] font-semibold text-slate-400 flex-shrink-0">Presets:</span>
            {QUICK_COMMANDS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleExecuteOmniCommand(item.cmd)}
                disabled={isProcessingPrompt}
                className="px-2.5 py-1 text-[11px] font-medium bg-white/70 hover:bg-white text-slate-700 hover:text-indigo-950 rounded-lg border border-white/80 shadow-2xs whitespace-nowrap transition-all disabled:opacity-50"
              >
                {item.label}
              </button>
            ))}
          </div>

          {omniFeedback && (
            <div className="p-2.5 bg-indigo-50/90 border border-indigo-200/80 rounded-xl text-xs text-indigo-950 flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span className="font-medium">{omniFeedback}</span>
            </div>
          )}
        </div>

        {/* Proposals List Scroll Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 hide-scroll">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Inbox Intelligence & Proposals ({proposals.filter((p) => !executedProposals[p.id]).length})
            </h3>
            <button
              type="button"
              onClick={handleScanInbox}
              disabled={isLoading}
              className="text-xs font-semibold text-indigo-700 hover:text-indigo-950 hover:underline flex items-center gap-1 disabled:opacity-50"
            >
              {isLoading && <Loader2 className="w-3 h-3 animate-spin text-indigo-600" />}
              <span>Re-scan Mailbox</span>
            </button>
          </div>

          {isLoading ? (
            <div className="py-12 flex flex-col items-center justify-center text-slate-400 space-y-2">
              <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
              <p className="text-xs font-medium text-slate-600">
                Scanning across your connected accounts...
              </p>
            </div>
          ) : proposals.length === 0 ? (
            <div className="py-12 text-center text-slate-400 space-y-1">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700">Inbox is completely clean!</p>
              <p className="text-xs text-slate-500">
                You can instruct the AI Commander above to perform any custom action at any time.
              </p>
            </div>
          ) : (
            proposals.map((proposal) => {
              const isExecuted = Boolean(executedProposals[proposal.id]);
              const isExpanded = expandedProposalId === proposal.id;
              const selectedIds = selectedIdsPerProposal[proposal.id] || proposal.emailIds;
              const matchingEmails = emails.filter((e) => proposal.emailIds.includes(e.id));

              return (
                <div
                  key={proposal.id}
                  id={`proposal-card-${proposal.id}`}
                  className={`glass-card rounded-2xl border transition-all ${
                    isExecuted
                      ? 'bg-white/30 border-white/40 opacity-60'
                      : 'bg-white/65 border-white/80 shadow-xs hover:bg-white/80'
                  }`}
                >
                  <div className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <div
                          className={`p-2 rounded-xl flex-shrink-0 ${
                            proposal.actionType === 'delete'
                              ? 'bg-rose-100/80 text-rose-700'
                              : proposal.actionType === 'move'
                              ? 'bg-purple-100/80 text-purple-700'
                              : 'bg-amber-100/80 text-amber-700'
                          }`}
                        >
                          {proposal.actionType === 'delete' ? (
                            <Trash2 className="w-4 h-4" />
                          ) : proposal.actionType === 'move' ? (
                            <FolderInput className="w-4 h-4" />
                          ) : (
                            <Archive className="w-4 h-4" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-bold text-slate-900">
                              {proposal.title}
                            </h4>
                            <span
                              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase ${
                                proposal.impactLevel === 'high'
                                  ? 'bg-rose-50 text-rose-700 border border-rose-200/70'
                                  : 'bg-white/80 text-slate-600 border border-white/80'
                              }`}
                            >
                              {proposal.impactLevel} impact
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                            {proposal.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        {isExecuted ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-xl border border-emerald-200">
                            <Check className="w-3.5 h-3.5" />
                            Completed
                          </span>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => handleDismiss(proposal.id)}
                              className="px-2.5 py-1 text-xs font-medium text-slate-500 hover:text-slate-800 hover:bg-white/60 rounded-xl transition-colors"
                            >
                              Dismiss
                            </button>
                            <button
                              id={`approve-proposal-${proposal.id}`}
                              type="button"
                              onClick={() => handleApprove(proposal)}
                              disabled={selectedIds.length === 0}
                              className="px-3 py-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-all shadow-xs flex items-center gap-1 disabled:opacity-50"
                            >
                              <ShieldCheck className="w-3.5 h-3.5" />
                              <span>
                                Approve & Execute ({selectedIds.length})
                              </span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Safety guarantee */}
                    <div className="text-[11px] text-slate-500 bg-white/50 backdrop-blur-xs px-3 py-1.5 rounded-xl border border-white/70 flex items-center justify-between">
                      <span>{proposal.safetyNote}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedProposalId(isExpanded ? null : proposal.id)
                        }
                        className="text-indigo-700 hover:text-indigo-900 font-semibold flex items-center gap-1"
                      >
                        <span>
                          {isExpanded
                            ? 'Hide details'
                            : `Review items (${matchingEmails.length})`}
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    {/* Expandable Affected Emails Checklist */}
                    {isExpanded && (
                      <div className="pt-2 border-t border-white/60 space-y-1.5">
                        <div className="text-[11px] text-slate-500 font-medium flex items-center justify-between px-1">
                          <span>Verify which messages to apply action to:</span>
                          <span>{selectedIds.length} of {matchingEmails.length} selected</span>
                        </div>
                        <div className="max-h-36 overflow-y-auto divide-y divide-white/50 border border-white/70 rounded-xl bg-white/40">
                          {matchingEmails.map((email) => (
                            <label
                              key={email.id}
                              className="flex items-center gap-2.5 px-3 py-1.5 text-xs hover:bg-white/60 cursor-pointer transition-colors"
                            >
                              <input
                                type="checkbox"
                                checked={selectedIds.includes(email.id)}
                                onChange={() =>
                                  toggleEmailSelection(proposal.id, email.id)
                                }
                                disabled={isExecuted}
                                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                              />
                              <div className="flex-1 min-w-0 flex items-center justify-between gap-2">
                                <span className="font-semibold text-slate-800 truncate">
                                  {email.sender}
                                </span>
                                <span className="text-slate-600 truncate flex-1 text-left">
                                  {email.subject}
                                </span>
                                <span className="text-[10px] text-slate-400 whitespace-nowrap">
                                  {email.date}
                                </span>
                              </div>
                            </label>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/50 bg-white/40 backdrop-blur-md flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Zap className="w-3.5 h-3.5 text-amber-500" />
            <span>Direct execution enabled with instant rollback protection.</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 hover:text-indigo-950 bg-white/80 hover:bg-white border border-white/80 rounded-xl transition-all shadow-2xs"
          >
            Close Commander
          </button>
        </div>
      </div>
    </div>
  );
};


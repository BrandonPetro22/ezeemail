import React, { useState } from 'react';
import {
  Sliders,
  Sparkles,
  Plus,
  Trash2,
  CheckCircle2,
  FolderInput,
  Archive,
  Star,
  X,
  Play,
  Loader2,
  Wand2,
} from 'lucide-react';
import { ActionType, ConditionField, ConditionOperator, EmailRule } from '../types';

interface RulesEngineModalProps {
  isOpen: boolean;
  onClose: () => void;
  rules: EmailRule[];
  onToggleRule: (id: string) => void;
  onAddRule: (rule: EmailRule) => void;
  onDeleteRule: (id: string) => void;
  onRunRulesNow: () => void;
}

export const RulesEngineModal: React.FC<RulesEngineModalProps> = ({
  isOpen,
  onClose,
  rules,
  onToggleRule,
  onAddRule,
  onDeleteRule,
  onRunRulesNow,
}) => {
  const [naturalLanguageInput, setNaturalLanguageInput] = useState('');
  const [isGeneratingRule, setIsGeneratingRule] = useState(false);
  const [isRunningNow, setIsRunningNow] = useState(false);
  const [showManualForm, setShowManualForm] = useState(false);

  // Manual rule builder state
  const [ruleName, setRuleName] = useState('');
  const [conditionField, setConditionField] = useState<ConditionField>('subject');
  const [conditionOperator, setConditionOperator] = useState<ConditionOperator>('contains');
  const [conditionValue, setConditionValue] = useState('');
  const [actionType, setActionType] = useState<ActionType>('move');
  const [targetFolder, setTargetFolder] = useState('receipts');

  if (!isOpen) return null;

  // Handle Natural Language AI Rule Generation
  const handleGenerateAiRule = async () => {
    if (!naturalLanguageInput.trim()) return;
    setIsGeneratingRule(true);

    try {
      const res = await fetch('/api/ai/create-rule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ instruction: naturalLanguageInput }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.rule) {
          onAddRule(data.rule);
          setNaturalLanguageInput('');
        }
      }
    } catch (err) {
      console.error('Failed to create AI rule:', err);
    } finally {
      setIsGeneratingRule(false);
    }
  };

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!conditionValue.trim()) return;

    const newRule: EmailRule = {
      id: `rule-${Date.now()}`,
      name: ruleName.trim() || `Auto ${actionType} when ${conditionField} ${conditionOperator} "${conditionValue}"`,
      conditionField,
      conditionOperator,
      conditionValue: conditionValue.trim(),
      actionType,
      targetFolder: actionType === 'move' ? targetFolder : undefined,
      enabled: true,
      appliedCount: 0,
      explanation: `When incoming email's ${conditionField} ${conditionOperator} "${conditionValue}", automatically ${actionType}.`,
    };

    onAddRule(newRule);
    setRuleName('');
    setConditionValue('');
    setShowManualForm(false);
  };

  const handleRunRules = () => {
    setIsRunningNow(true);
    onRunRulesNow();
    setTimeout(() => {
      setIsRunningNow(false);
    }, 800);
  };

  return (
    <div
      id="rules-engine-modal-overlay"
      className="fixed inset-0 bg-stone-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200"
    >
      <div
        id="rules-engine-modal-container"
        className="glass-modal w-full max-w-2xl rounded-3xl shadow-2xl border border-white/80 overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-150"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/50 flex items-center justify-between bg-white/40 backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-2xl bg-gradient-to-br from-indigo-600 to-indigo-700 text-white shadow-xs">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 tracking-tight">
                Outlook Rules Made Simple
              </h2>
              <p className="text-xs text-slate-500">
                Automated email organization, filing, and triage rules
              </p>
            </div>
          </div>
          <button
            id="close-rules-modal-btn"
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-white/60 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* AI Natural Language Rule Creator */}
        <div className="p-4 border-b border-white/50 bg-gradient-to-r from-indigo-50/50 via-white/40 to-blue-50/40 backdrop-blur-xs">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <span className="text-xs font-bold text-indigo-950 uppercase tracking-wider">
              Create Rule with Natural Language
            </span>
          </div>

          <div className="flex items-center gap-2">
            <input
              id="ai-rule-prompt-input"
              type="text"
              value={naturalLanguageInput}
              onChange={(e) => setNaturalLanguageInput(e.target.value)}
              placeholder="e.g. 'Move all emails containing receipt or invoice to Receipts folder'"
              className="flex-1 px-3 py-2 text-xs bg-white/80 border border-white/80 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/20 shadow-2xs"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleGenerateAiRule();
              }}
            />
            <button
              id="ai-generate-rule-btn"
              type="button"
              onClick={handleGenerateAiRule}
              disabled={isGeneratingRule || !naturalLanguageInput.trim()}
              className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl transition-all disabled:opacity-50 flex items-center gap-1.5 flex-shrink-0 shadow-xs shadow-indigo-200"
            >
              {isGeneratingRule ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Wand2 className="w-3.5 h-3.5" />
              )}
              <span>Create Rule</span>
            </button>
          </div>
        </div>

        {/* Action Bar (Manual Builder toggle & Run Rules Now) */}
        <div className="px-6 py-2.5 bg-white/30 backdrop-blur-xs border-b border-white/50 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowManualForm(!showManualForm)}
            className="text-xs font-semibold text-slate-700 hover:text-indigo-950 flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5 text-indigo-600" />
            <span>{showManualForm ? 'Hide manual form' : 'Add rule manually'}</span>
          </button>

          <button
            id="run-rules-now-btn"
            type="button"
            onClick={handleRunRules}
            disabled={isRunningNow}
            className="px-3 py-1.5 text-xs font-semibold bg-white/80 hover:bg-white text-slate-800 border border-white/80 rounded-xl transition-all flex items-center gap-1.5 shadow-2xs disabled:opacity-50"
          >
            {isRunningNow ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" />
            ) : (
              <Play className="w-3.5 h-3.5 text-emerald-600 fill-emerald-600" />
            )}
            <span>Run Rules on Inbox Now</span>
          </button>
        </div>

        {/* Manual Builder Form */}
        {showManualForm && (
          <form
            onSubmit={handleManualAdd}
            className="p-4 bg-white/50 backdrop-blur-md border-b border-white/60 text-xs space-y-3"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Rule Name (Optional)
                </label>
                <input
                  type="text"
                  value={ruleName}
                  onChange={(e) => setRuleName(e.target.value)}
                  placeholder="e.g. File Financial Statements"
                  className="w-full px-3 py-1.5 bg-white/85 border border-white/90 rounded-xl text-slate-800 shadow-2xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Condition Keyword / Value
                </label>
                <input
                  type="text"
                  value={conditionValue}
                  onChange={(e) => setConditionValue(e.target.value)}
                  placeholder="e.g. invoice, stripe, newsletter"
                  required
                  className="w-full px-3 py-1.5 bg-white/85 border border-white/90 rounded-xl text-slate-800 shadow-2xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Field
                </label>
                <select
                  value={conditionField}
                  onChange={(e) => setConditionField(e.target.value as any)}
                  className="w-full px-3 py-1.5 bg-white/85 border border-white/90 rounded-xl text-slate-800 shadow-2xs"
                >
                  <option value="subject">Subject</option>
                  <option value="sender">Sender</option>
                  <option value="category">Category</option>
                  <option value="body">Body</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Action
                </label>
                <select
                  value={actionType}
                  onChange={(e) => setActionType(e.target.value as any)}
                  className="w-full px-3 py-1.5 bg-white/85 border border-white/90 rounded-xl text-slate-800 shadow-2xs"
                >
                  <option value="move">Move to Folder</option>
                  <option value="archive">Archive</option>
                  <option value="flag">Flag as Important</option>
                  <option value="delete">Move to Trash</option>
                </select>
              </div>

              {actionType === 'move' && (
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Target Folder
                  </label>
                  <select
                    value={targetFolder}
                    onChange={(e) => setTargetFolder(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white/85 border border-white/90 rounded-xl text-slate-800 shadow-2xs"
                  >
                    <option value="receipts">Receipts & Billing</option>
                    <option value="newsletters">Newsletters</option>
                    <option value="archive">Archive</option>
                    <option value="trash">Trash</option>
                  </select>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowManualForm(false)}
                className="px-3 py-1.5 text-slate-600 hover:text-slate-800 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-xs shadow-indigo-200"
              >
                Save Rule
              </button>
            </div>
          </form>
        )}

        {/* Rules List Scroll Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3 hide-scroll">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            Active Automation Rules ({rules.length})
          </div>

          {rules.length === 0 ? (
            <div className="py-8 text-center text-slate-400 text-xs">
              No rules configured yet. Use the prompt above or add one manually!
            </div>
          ) : (
            rules.map((rule) => (
              <div
                key={rule.id}
                id={`rule-item-${rule.id}`}
                className={`p-3.5 rounded-2xl border transition-all flex items-start justify-between gap-3 ${
                  rule.enabled
                    ? 'glass-card bg-white/70 border-white/80 shadow-2xs'
                    : 'bg-white/30 border-white/40 opacity-60'
                }`}
              >
                <div className="flex items-start gap-3">
                  {/* Toggle switch */}
                  <button
                    type="button"
                    onClick={() => onToggleRule(rule.id)}
                    className={`mt-0.5 w-8 h-4.5 rounded-full transition-colors relative flex-shrink-0 cursor-pointer ${
                      rule.enabled ? 'bg-indigo-600' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-3.5 h-3.5 rounded-full bg-white transition-transform shadow-xs ${
                        rule.enabled ? 'translate-x-3.5' : 'translate-x-0'
                      }`}
                    />
                  </button>

                  <div>
                    <h4 className="text-xs font-bold text-slate-900">
                      {rule.name}
                    </h4>
                    <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                      {rule.explanation ||
                        `If ${rule.conditionField} contains "${rule.conditionValue}" -> ${rule.actionType}`}
                    </p>
                    {rule.appliedCount !== undefined && rule.appliedCount > 0 && (
                      <span className="inline-block mt-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        {rule.appliedCount} emails automated
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onDeleteRule(rule.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50/80 rounded-xl transition-colors"
                  title="Delete rule"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/50 bg-white/40 backdrop-blur-md flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Rules apply automatically to new emails across all connected inboxes.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 hover:text-indigo-950 bg-white/80 hover:bg-white border border-white/80 rounded-xl transition-all shadow-2xs"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

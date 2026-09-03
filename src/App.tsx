import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Email,
  EmailAccount,
  EmailRule,
  MailFolder,
  CleanupProposal,
  CustomizationSettings,
  PrivacySettings,
  CustomFolder,
} from './types';
import { SEED_ACCOUNTS, SEED_EMAILS, INITIAL_RULES } from './data/seedEmails';
import { Sidebar } from './components/Sidebar';
import { EmailListPane } from './components/EmailListPane';
import { ReadingPane } from './components/ReadingPane';
import { AIAgentCleanupModal } from './components/AIAgentCleanupModal';
import { RulesEngineModal } from './components/RulesEngineModal';
import { ComposeModal } from './components/ComposeModal';
import { DistractionFreeView } from './components/DistractionFreeView';
import { AddAccountModal } from './components/AddAccountModal';
import { CustomizationModal } from './components/CustomizationModal';
import { DesktopInstallModal } from './components/DesktopInstallModal';
import { WelcomeOnboarding } from './components/WelcomeOnboarding';
import {
  loadDecryptedVault,
  saveEncryptedVault,
  clearMasterVault,
} from './services/cryptoVault';
import {
  Keyboard,
  Sparkles,
  RotateCcw,
  CheckCircle,
  X,
  SlidersHorizontal,
  Zap,
  Monitor,
} from 'lucide-react';

const DEFAULT_CUSTOMIZATION: CustomizationSettings = {
  theme: 'nordic',
  glassIntensity: 'medium',
  density: 'comfortable',
  customFolders: [
    {
      id: 'folder-travel',
      name: 'Travel & Trips',
      color: '#0891b2',
      iconName: 'folder',
      isCustom: true,
      isVisible: true,
    },
    {
      id: 'folder-finance',
      name: 'Tax & Finance',
      color: '#059669',
      iconName: 'folder',
      isCustom: true,
      isVisible: true,
    },
  ],
  enabledFunctions: {
    uninhibitedMode: true,
    aiAgent: true,
    rulesEngine: true,
    aiSummaries: true,
    smartCategories: true,
    calendarSync: true,
    distractionFree: true,
    keyboardShortcuts: true,
    swipeGestures: true,
  },
};

const DEFAULT_PRIVACY: PrivacySettings = {
  persistenceEnabled: true,
  zeroKnowledgeEnabled: true,
  telemetryDisabled: true,
  localEncryptionPassphraseSet: false,
};

export default function App() {
  const [accounts, setAccounts] = useState<EmailAccount[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState<string>('all');
  const [selectedFolder, setSelectedFolder] = useState<MailFolder>('inbox');
  const [emails, setEmails] = useState<Email[]>([]);
  const [rules, setRules] = useState<EmailRule[]>(INITIAL_RULES);
  const [selectedEmailId, setSelectedEmailId] = useState<string | null>(null);
  const [vaultLoaded, setVaultLoaded] = useState<boolean>(false);

  // Customization & Privacy state
  const [customization, setCustomization] = useState<CustomizationSettings>(DEFAULT_CUSTOMIZATION);
  const [privacy, setPrivacy] = useState<PrivacySettings>(DEFAULT_PRIVACY);

  // Modals & Overlay state
  const [isDistractionFree, setIsDistractionFree] = useState<boolean>(false);
  const [isCleanupModalOpen, setIsCleanupModalOpen] = useState<boolean>(false);
  const [isRulesModalOpen, setIsRulesModalOpen] = useState<boolean>(false);
  const [isComposeModalOpen, setIsComposeModalOpen] = useState<boolean>(false);
  const [isAddAccountModalOpen, setIsAddAccountModalOpen] = useState<boolean>(false);
  const [isCustomizationModalOpen, setIsCustomizationModalOpen] = useState<boolean>(false);
  const [isDesktopInstallOpen, setIsDesktopInstallOpen] = useState<boolean>(false);
  const [showShortcutsGuide, setShowShortcutsGuide] = useState<boolean>(false);

  // Undo state for AI Agent actions
  const [lastExecutedAction, setLastExecutedAction] = useState<{
    proposal?: CleanupProposal;
    affectedEmailIds: string[];
    previousStates: { id: string; folder: MailFolder; isRead: boolean; isFlagged: boolean; labels?: string[] }[];
    summary?: string;
  } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // 1. Initial Load from Encrypted Web Crypto Vault
  useEffect(() => {
    async function loadVault() {
      try {
        const vault = await loadDecryptedVault();
        if (vault) {
          if (Array.isArray(vault.emails)) setEmails(vault.emails);
          if (Array.isArray(vault.accounts)) setAccounts(vault.accounts);
          if (Array.isArray(vault.rules)) setRules(vault.rules);
          if (vault.customization) setCustomization(vault.customization);
          if (vault.privacy) setPrivacy(vault.privacy);
          if (Array.isArray(vault.emails) && vault.emails.length > 0) {
            setSelectedEmailId(vault.emails[0].id);
          }
        }
      } catch (err) {
        console.error('Error loading encrypted vault:', err);
      } finally {
        setVaultLoaded(true);
      }
    }
    loadVault();
  }, []);

  // 2. Encrypted Persistence save on state updates
  useEffect(() => {
    if (!vaultLoaded || !privacy.persistenceEnabled) return;

    const timer = setTimeout(() => {
      saveEncryptedVault({
        emails,
        accounts,
        rules,
        customization,
        privacy,
      }).catch((err) => console.error('Error saving encrypted vault:', err));
    }, 1000);

    return () => clearTimeout(timer);
  }, [vaultLoaded, emails, accounts, rules, customization, privacy]);

  // Dynamic Theme Styling
  const themeClass = useMemo(() => {
    switch (customization.theme) {
      case 'obsidian':
        return 'bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-slate-100';
      case 'lavender':
        return 'bg-gradient-to-br from-purple-50 via-fuchsia-50 to-indigo-100 text-slate-800';
      case 'emerald':
        return 'bg-gradient-to-br from-emerald-50 via-teal-50 to-slate-100 text-slate-800';
      case 'sunset':
        return 'bg-gradient-to-br from-amber-50 via-orange-50 to-rose-100 text-slate-800';
      case 'slate':
        return 'bg-gradient-to-br from-stone-50 via-slate-50 to-zinc-100 text-slate-800';
      case 'nordic':
      default:
        return 'bg-gradient-to-br from-slate-50 via-sky-50 to-blue-100 text-slate-800';
    }
  }, [customization.theme]);

  // Filter emails by current account and folder
  const currentFolderEmails = useMemo(() => {
    return emails.filter((email) => {
      // Filter by account (if not 'all')
      if (selectedAccountId !== 'all' && email.accountId !== selectedAccountId) {
        return false;
      }

      // Filter by folder or custom section
      if (selectedFolder === 'vip') {
        return email.isFlagged && email.folder !== 'trash';
      }

      // Check if folder matches standard folder or matches custom section / label
      if (email.folder === selectedFolder) {
        return true;
      }

      // If viewing a custom section by name or id
      const normFolder = selectedFolder.toLowerCase();
      if (email.folder.toLowerCase() === normFolder) return true;
      if (email.labels && email.labels.some((l) => l.toLowerCase() === normFolder)) return true;

      return false;
    });
  }, [emails, selectedAccountId, selectedFolder]);

  // Selected email object
  const selectedEmail = useMemo(() => {
    return (
      currentFolderEmails.find((e) => e.id === selectedEmailId) ||
      currentFolderEmails[0] ||
      null
    );
  }, [currentFolderEmails, selectedEmailId]);

  // Sync selected email ID if folder changes and previous is not present
  useEffect(() => {
    if (
      currentFolderEmails.length > 0 &&
      (!selectedEmailId || !currentFolderEmails.some((e) => e.id === selectedEmailId))
    ) {
      setSelectedEmailId(currentFolderEmails[0].id);
    }
  }, [currentFolderEmails, selectedEmailId]);

  // Custom folder counts
  const customFolderCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    (customization.customFolders || []).forEach((cf) => {
      const norm = cf.name.toLowerCase();
      const count = emails.filter((e) => {
        if (selectedAccountId !== 'all' && e.accountId !== selectedAccountId) return false;
        return (
          e.folder.toLowerCase() === norm ||
          e.folder === cf.id ||
          Boolean(e.labels?.some((l) => l.toLowerCase() === norm))
        );
      }).length;
      counts[cf.id] = count;
      counts[norm] = count;
    });
    return counts;
  }, [emails, customization.customFolders, selectedAccountId]);

  // Keyboard Shortcuts (J / K navigation, E archive, D delete, S flag, C compose, Z focus)
  useEffect(() => {
    if (!customization.enabledFunctions.keyboardShortcuts) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable ||
        isComposeModalOpen ||
        isCleanupModalOpen ||
        isRulesModalOpen ||
        isAddAccountModalOpen ||
        isCustomizationModalOpen
      ) {
        return;
      }

      if (e.key === 'j' || e.key === 'ArrowDown') {
        e.preventDefault();
        const currentIndex = currentFolderEmails.findIndex(
          (m) => m.id === selectedEmail?.id
        );
        if (currentIndex >= 0 && currentIndex < currentFolderEmails.length - 1) {
          setSelectedEmailId(currentFolderEmails[currentIndex + 1].id);
        }
      } else if (e.key === 'k' || e.key === 'ArrowUp') {
        e.preventDefault();
        const currentIndex = currentFolderEmails.findIndex(
          (m) => m.id === selectedEmail?.id
        );
        if (currentIndex > 0) {
          setSelectedEmailId(currentFolderEmails[currentIndex - 1].id);
        }
      } else if (e.key === 'e' && selectedEmail) {
        e.preventDefault();
        handleArchive(selectedEmail.id);
      } else if (e.key === 'd' && selectedEmail) {
        e.preventDefault();
        handleDelete(selectedEmail.id);
      } else if (e.key === 's' && selectedEmail) {
        e.preventDefault();
        handleToggleFlag(selectedEmail.id, e as any);
      } else if (e.key === 'c') {
        e.preventDefault();
        setIsComposeModalOpen(true);
      } else if (e.key === 'z' && selectedEmail) {
        e.preventDefault();
        setIsDistractionFree((prev) => !prev);
      } else if (e.key === '?') {
        e.preventDefault();
        setShowShortcutsGuide((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    currentFolderEmails,
    selectedEmail,
    isComposeModalOpen,
    isCleanupModalOpen,
    isRulesModalOpen,
    isAddAccountModalOpen,
    isCustomizationModalOpen,
    customization.enabledFunctions.keyboardShortcuts,
  ]);

  // Toast helper
  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 4000);
  };

  // Actions
  const handleArchive = (emailId: string) => {
    setEmails((prev) =>
      prev.map((e) => (e.id === emailId ? { ...e, folder: 'archive' } : e))
    );
    showToast('Conversation archived');
  };

  const handleDelete = (emailId: string) => {
    setEmails((prev) =>
      prev.map((e) => (e.id === emailId ? { ...e, folder: 'trash' } : e))
    );
    showToast('Conversation moved to Trash');
  };

  const handleToggleFlag = (emailId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setEmails((prev) =>
      prev.map((email) =>
        email.id === emailId ? { ...email, isFlagged: !email.isFlagged } : email
      )
    );
  };

  const handleToggleRead = (emailId: string) => {
    setEmails((prev) =>
      prev.map((email) =>
        email.id === emailId ? { ...email, isRead: !email.isRead } : email
      )
    );
  };

  const handleMoveToFolder = (emailId: string, targetFolder: MailFolder) => {
    setEmails((prev) =>
      prev.map((e) => (e.id === emailId ? { ...e, folder: targetFolder } : e))
    );
    showToast(`Moved to ${targetFolder}`);
  };

  const handleBatchArchive = (ids: string[]) => {
    setEmails((prev) =>
      prev.map((email) =>
        ids.includes(email.id) ? { ...email, folder: 'archive' } : email
      )
    );
    showToast(`Archived ${ids.length} conversations`);
  };

  const handleBatchDelete = (ids: string[]) => {
    setEmails((prev) =>
      prev.map((email) =>
        ids.includes(email.id) ? { ...email, folder: 'trash' } : email
      )
    );
    showToast(`Moved ${ids.length} conversations to Trash`);
  };

  const handleBatchMarkRead = (ids: string[]) => {
    setEmails((prev) =>
      prev.map((email) =>
        ids.includes(email.id) ? { ...email, isRead: true } : email
      )
    );
    showToast(`Marked ${ids.length} conversations as read`);
  };

  // AI Summary update
  const handleUpdateEmailSummary = (emailId: string, newSummary: any) => {
    setEmails((prev) =>
      prev.map((email) =>
        email.id === emailId ? { ...email, aiSummary: newSummary } : email
      )
    );
    showToast('AI Executive summary refreshed');
  };

  // Send reply
  const handleSendReply = (emailId: string, replyText: string) => {
    const original = emails.find((e) => e.id === emailId);
    if (!original) return;

    const newReplyEmail: Email = {
      id: `reply-${Date.now()}`,
      accountId: original.accountId,
      accountName: original.accountName,
      sender: 'Alex Morgan',
      senderEmail: original.recipientEmail,
      recipient: original.sender,
      recipientEmail: original.senderEmail,
      subject: original.subject.startsWith('Re:')
        ? original.subject
        : `Re: ${original.subject}`,
      preview: replyText.slice(0, 80),
      body: replyText,
      date: 'Just now',
      timestamp: Date.now(),
      isRead: true,
      isFlagged: false,
      folder: 'sent',
      category: 'Primary',
      urgency: 'normal',
    };

    setEmails((prev) => [newReplyEmail, ...prev]);
    showToast('Reply sent successfully');
  };

  // Compose new email
  const handleSendNewEmail = (draft: {
    accountId: string;
    recipient: string;
    recipientEmail: string;
    subject: string;
    body: string;
  }) => {
    const account =
      accounts.find((a) => a.id === draft.accountId) || accounts[1] || accounts[0];

    const newEmail: Email = {
      id: `email-${Date.now()}`,
      accountId: account.id,
      accountName: account.name,
      sender: 'Alex Morgan',
      senderEmail: account.email,
      recipient: draft.recipient,
      recipientEmail: draft.recipientEmail,
      subject: draft.subject,
      preview: draft.body.slice(0, 80),
      body: draft.body,
      date: 'Just now',
      timestamp: Date.now(),
      isRead: true,
      isFlagged: false,
      folder: 'sent',
      category: 'Primary',
      urgency: 'normal',
    };

    setEmails((prev) => [newEmail, ...prev]);
    showToast('Message sent');
  };

  // Add new account from AddAccountModal
  const handleAddAccount = (newAcc: EmailAccount) => {
    setAccounts((prev) => [...prev, newAcc]);

    // Create a welcoming sync email for the newly connected inbox
    const welcomeEmail: Email = {
      id: `sync-${newAcc.id}-${Date.now()}`,
      accountId: newAcc.id,
      accountName: newAcc.name,
      sender: `${newAcc.name} Service`,
      senderEmail: `support@${newAcc.email.split('@')[1] || 'mail.com'}`,
      recipient: 'Alex Morgan',
      recipientEmail: newAcc.email,
      subject: `Connected to EZEEMAIL: ${newAcc.email}`,
      preview: `Your ${newAcc.provider.toUpperCase()} mailbox has been successfully connected to your EZEEMAIL Unified Inbox.`,
      body: `Hello Alex,\n\nYour account ${newAcc.email} is now connected. All incoming messages, threads, and receipts will sync into your zero-knowledge client vault.\n\nYou can use EZEEMAIL's Unrestricted AI to triage, file, sort, or automate anything across this inbox without limitations.\n\nWarm regards,\nEZEEMAIL Gateway`,
      date: 'Just now',
      timestamp: Date.now(),
      isRead: false,
      isFlagged: true,
      folder: 'inbox',
      category: 'Primary',
      urgency: 'normal',
    };

    setEmails((prev) => [welcomeEmail, ...prev]);
    setSelectedAccountId(newAcc.id);
    showToast(`Connected ${newAcc.name} (${newAcc.email})`);
  };

  // Unrestricted AI omni-command execution
  const handleExecuteOmniActions = (actions: any[], summary: string) => {
    // Record current states for affected emails
    const affectedIds = new Set<string>();
    actions.forEach((a) => {
      if (Array.isArray(a.emailIds)) a.emailIds.forEach((id: string) => affectedIds.add(id));
    });

    const previousStates = emails
      .filter((e) => affectedIds.has(e.id))
      .map((e) => ({
        id: e.id,
        folder: e.folder,
        isRead: e.isRead,
        isFlagged: e.isFlagged,
        labels: e.labels ? [...e.labels] : [],
      }));

    setLastExecutedAction({
      affectedEmailIds: Array.from(affectedIds),
      previousStates,
      summary,
    });

    // Execute each action in sequence
    actions.forEach((action) => {
      const type = action.action;

      if (type === 'DELETE') {
        const ids = action.emailIds || [];
        setEmails((prev) =>
          prev.map((e) => (ids.includes(e.id) ? { ...e, folder: 'trash' } : e))
        );
      } else if (type === 'MOVE') {
        const ids = action.emailIds || [];
        const dest = (action.targetFolder || 'archive') as MailFolder;
        setEmails((prev) =>
          prev.map((e) => (ids.includes(e.id) ? { ...e, folder: dest } : e))
        );
      } else if (type === 'LABEL') {
        const ids = action.emailIds || [];
        const label = action.label;
        if (label) {
          setEmails((prev) =>
            prev.map((e) => {
              if (!ids.includes(e.id)) return e;
              const existing = e.labels || [];
              return {
                ...e,
                labels: existing.includes(label) ? existing : [...existing, label],
              };
            })
          );
        }
      } else if (type === 'FLAG') {
        const ids = action.emailIds || [];
        const flagged = action.isFlagged !== false;
        setEmails((prev) =>
          prev.map((e) => (ids.includes(e.id) ? { ...e, isFlagged: flagged } : e))
        );
      } else if (type === 'MARK_READ') {
        const ids = action.emailIds || [];
        const isRead = action.isRead !== false;
        setEmails((prev) =>
          prev.map((e) => (ids.includes(e.id) ? { ...e, isRead } : e))
        );
      } else if (type === 'SET_URGENCY') {
        const ids = action.emailIds || [];
        const urg = action.urgency || 'normal';
        setEmails((prev) =>
          prev.map((e) => (ids.includes(e.id) ? { ...e, urgency: urg } : e))
        );
      } else if (type === 'EMPTY_TRASH') {
        setEmails((prev) => prev.filter((e) => e.folder !== 'trash'));
      } else if (type === 'CREATE_RULE' && action.rule) {
        const newRule: EmailRule = {
          id: `rule-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          name: action.rule.name || 'Automated Rule',
          conditionField: action.rule.conditionField || 'subject',
          conditionOperator: action.rule.conditionOperator || 'contains',
          conditionValue: action.rule.conditionValue || '',
          actionType: action.rule.actionType || 'move',
          targetFolder: action.rule.targetFolder || 'receipts',
          enabled: true,
          explanation: action.rule.explanation || 'Created by EZEEMAIL AI Commander',
          appliedCount: 0,
        };
        setRules((prev) => [...prev, newRule]);
      } else if (type === 'CREATE_FOLDER' && action.folderName) {
        const newFolder: CustomFolder = {
          id: `folder-${Date.now()}`,
          name: action.folderName,
          color: action.color || '#4f46e5',
          iconName: 'folder',
          isCustom: true,
          isVisible: true,
        };
        setCustomization((prev) => ({
          ...prev,
          customFolders: [...prev.customFolders, newFolder],
        }));
      }
    });

    showToast(`AI Executed: ${summary}`);
  };

  // Standard AI Cleanup Proposal approval
  const handleExecuteCleanupProposal = (
    proposal: CleanupProposal,
    selectedEmailIds: string[]
  ) => {
    const previousStates = emails
      .filter((e) => selectedEmailIds.includes(e.id))
      .map((e) => ({
        id: e.id,
        folder: e.folder,
        isRead: e.isRead,
        isFlagged: e.isFlagged,
      }));

    setLastExecutedAction({
      proposal,
      affectedEmailIds: selectedEmailIds,
      previousStates,
      summary: proposal.title,
    });

    setEmails((prev) =>
      prev.map((email) => {
        if (!selectedEmailIds.includes(email.id)) return email;

        if (proposal.actionType === 'archive') {
          return { ...email, folder: 'archive' };
        } else if (proposal.actionType === 'delete') {
          return { ...email, folder: 'trash' };
        } else if (proposal.actionType === 'move' && proposal.targetFolder) {
          return { ...email, folder: proposal.targetFolder as MailFolder };
        } else if (proposal.actionType === 'markRead') {
          return { ...email, isRead: true };
        } else if (proposal.actionType === 'flag') {
          return { ...email, isFlagged: true };
        }
        return email;
      })
    );

    showToast(`AI applied: ${proposal.title} (${selectedEmailIds.length} emails)`);
  };

  // Undo Last Action
  const handleUndoLastAction = () => {
    if (!lastExecutedAction) return;

    setEmails((prev) =>
      prev.map((email) => {
        const prevRec = lastExecutedAction.previousStates.find((p) => p.id === email.id);
        if (prevRec) {
          return {
            ...email,
            folder: prevRec.folder,
            isRead: prevRec.isRead,
            isFlagged: prevRec.isFlagged,
            labels: prevRec.labels || email.labels,
          };
        }
        return email;
      })
    );

    setLastExecutedAction(null);
    showToast('Last action undone successfully');
  };

  // Rules Engine Handlers
  const handleToggleRule = (ruleId: string) => {
    setRules((prev) =>
      prev.map((r) => (r.id === ruleId ? { ...r, enabled: !r.enabled } : r))
    );
  };

  const handleAddRule = (newRule: EmailRule) => {
    setRules((prev) => [...prev, newRule]);
    showToast(`Rule added: "${newRule.name}"`);
  };

  const handleDeleteRule = (ruleId: string) => {
    setRules((prev) => prev.filter((r) => r.id !== ruleId));
    showToast('Rule deleted');
  };

  const handleRunRulesNow = () => {
    let matchedCount = 0;
    const activeRules = rules.filter((r) => r.enabled);

    setEmails((prev) =>
      prev.map((email) => {
        let current = { ...email };
        activeRules.forEach((rule) => {
          const { conditionField, conditionOperator, conditionValue, actionType, targetFolder } = rule;
          let fieldValue = '';
          if (conditionField === 'sender') fieldValue = current.sender + ' ' + current.senderEmail;
          else if (conditionField === 'subject') fieldValue = current.subject;
          else if (conditionField === 'category') fieldValue = current.category;
          else if (conditionField === 'body') fieldValue = current.body;

          let matches = false;
          const fv = fieldValue.toLowerCase();
          const q = conditionValue.toLowerCase();

          if (conditionOperator === 'contains') matches = fv.includes(q);
          else if (conditionOperator === 'equals') matches = fv === q;
          else if (conditionOperator === 'startsWith') matches = fv.startsWith(q);
          else if (conditionOperator === 'notContains') matches = !fv.includes(q);

          if (matches) {
            matchedCount++;
            if (actionType === 'move' && targetFolder) current.folder = targetFolder as MailFolder;
            else if (actionType === 'archive') current.folder = 'archive';
            else if (actionType === 'delete') current.folder = 'trash';
            else if (actionType === 'markRead') current.isRead = true;
            else if (actionType === 'flag') current.isFlagged = true;
          }
        });
        return current;
      })
    );

    showToast(`Automation evaluated: ${matchedCount} rules applied`);
  };

  // Reset to Defaults
  const handleResetToDefaults = () => {
    setCustomization(DEFAULT_CUSTOMIZATION);
    setPrivacy(DEFAULT_PRIVACY);
    showToast('Customizations reset to defaults');
  };

  // Restore Vault
  const handleRestoreVault = (restored: any) => {
    if (restored.emails) setEmails(restored.emails);
    if (restored.accounts) setAccounts(restored.accounts);
    if (restored.rules) setRules(restored.rules);
    if (restored.customization) setCustomization(restored.customization);
    if (restored.privacy) setPrivacy(restored.privacy);
    showToast('Encrypted vault restored successfully');
  };

  // Connect first account on clean slate
  const handleConnectFirstAccount = (newAccount: EmailAccount) => {
    setAccounts([newAccount]);
    setSelectedAccountId(newAccount.id);

    const welcomeEmail: Email = {
      id: `welcome-${Date.now()}`,
      accountId: newAccount.id,
      accountName: newAccount.name,
      sender: 'EZEEMAIL Gateway',
      senderEmail: 'system@ezeemail.local',
      recipient: newAccount.name,
      recipientEmail: newAccount.email,
      subject: `Welcome to EZEEMAIL, ${newAccount.name}!`,
      preview: 'Your zero-knowledge mailbox is initialized and ready for secure communication.',
      body: `Hi ${newAccount.name},\n\nYour EZEEMAIL workspace is now active for ${newAccount.email}.\n\nHighlights of your new private inbox:\n• Clean Slate: Zero tracking, zero ads, and zero server logging.\n• 100% Private: All local caching uses Web Crypto AES-256-GCM encryption on your device.\n• AI Commander: Press 'Z' or tap the AI Commander button at the bottom-right for instant natural-language inbox cleanup.\n• Desktop App: Click 'Install Desktop App' in the left sidebar to install this directly to your Mac Dock or Windows Taskbar.\n\nEnjoy an ultra-fast, clutter-free email experience!\n\n— The EZEEMAIL Team`,
      date: 'Just now',
      timestamp: Date.now(),
      isRead: false,
      isFlagged: true,
      folder: 'inbox',
      category: 'Primary',
      urgency: 'normal',
    };

    setEmails([welcomeEmail]);
    setSelectedEmailId(welcomeEmail.id);
    showToast(`Connected ${newAccount.name} (${newAccount.email})`);
  };

  // Explicitly load sample demo inbox for testing
  const handleLoadDemoData = () => {
    setAccounts(SEED_ACCOUNTS);
    setEmails(SEED_EMAILS);
    setSelectedAccountId('all');
    setSelectedEmailId(SEED_EMAILS[0]?.id || null);
    showToast('Loaded sample demo emails and accounts');
  };

  // Reset entire mailbox back to pristine clean slate
  const handleClearToCleanSlate = async () => {
    await clearMasterVault();
    setAccounts([]);
    setEmails([]);
    setSelectedEmailId(null);
    setSelectedAccountId('all');
    setIsCustomizationModalOpen(false);
    showToast('Mailbox wiped to clean slate');
  };

  // Unread & flagged counts
  const unreadCount = useMemo(() => {
    return emails.filter((e) => !e.isRead && e.folder !== 'trash' && e.folder !== 'archive').length;
  }, [emails]);

  const flaggedCount = useMemo(() => {
    return emails.filter((e) => e.isFlagged && e.folder !== 'trash').length;
  }, [emails]);

  const receiptsCount = useMemo(() => {
    return emails.filter((e) => e.folder === 'receipts' || e.category === 'Receipts').length;
  }, [emails]);

  const newslettersCount = useMemo(() => {
    return emails.filter((e) => e.folder === 'newsletters' || e.category === 'Newsletters').length;
  }, [emails]);

  const activeRulesCount = useMemo(() => {
    return rules.filter((r) => r.isActive).length;
  }, [rules]);

  if (!vaultLoaded) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs text-slate-400 font-medium">Opening encrypted vault...</span>
        </div>
      </div>
    );
  }

  if (accounts.length === 0) {
    return (
      <WelcomeOnboarding
        onConnectAccount={handleConnectFirstAccount}
        onLoadDemoData={handleLoadDemoData}
      />
    );
  }

  return (
    <div
      id="app-root"
      className={`h-screen w-screen overflow-hidden flex flex-col transition-colors duration-300 font-sans ${themeClass}`}
    >
      {/* 3-Column Glass Layout: Sidebar, Email List, Detail View */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Column: Accounts & Folders */}
        <Sidebar
          accounts={accounts}
          selectedAccountId={selectedAccountId}
          onSelectAccount={setSelectedAccountId}
          selectedFolder={selectedFolder}
          onSelectFolder={setSelectedFolder}
          unreadCount={unreadCount}
          flaggedCount={flaggedCount}
          receiptsCount={receiptsCount}
          newslettersCount={newslettersCount}
          onOpenCompose={() => setIsComposeModalOpen(true)}
          onOpenCleanupAgent={() => setIsCleanupModalOpen(true)}
          onOpenRulesEngine={() => setIsRulesModalOpen(true)}
          onOpenAddAccount={() => setIsAddAccountModalOpen(true)}
          onOpenCustomization={() => setIsCustomizationModalOpen(true)}
          onOpenDesktopInstall={() => setIsDesktopInstallOpen(true)}
          cleanupProposalsCount={3}
          activeRulesCount={activeRulesCount}
          customization={customization}
          customFolderCounts={customFolderCounts}
        />

        {/* Center Column: Email List */}
        <EmailListPane
          emails={currentFolderEmails}
          selectedEmailId={selectedEmail?.id || null}
          onSelectEmail={setSelectedEmailId}
          onArchiveEmail={handleArchive}
          onDeleteEmail={handleDelete}
          onToggleFlag={handleToggleFlag}
          onToggleRead={handleToggleRead}
          selectedFolder={selectedFolder}
          onOpenCleanupAgent={() => setIsCleanupModalOpen(true)}
          onBatchArchive={handleBatchArchive}
          onBatchDelete={handleBatchDelete}
          onBatchMarkRead={handleBatchMarkRead}
        />

        {/* Right Column: Detail / Reading Pane */}
        <ReadingPane
          email={selectedEmail}
          onArchive={handleArchive}
          onDelete={handleDelete}
          onToggleFlag={handleToggleFlag}
          onMoveToFolder={handleMoveToFolder}
          onToggleDistractionFree={() => setIsDistractionFree(true)}
          onSendReply={handleSendReply}
          onUpdateEmailSummary={handleUpdateEmailSummary}
        />
      </div>

      {/* Floating Keyboard Shortcuts & AI Agent Badge */}
      <div className="fixed bottom-4 right-6 flex items-center gap-2 z-30 select-none">
        {lastExecutedAction && (
          <button
            type="button"
            onClick={handleUndoLastAction}
            className="px-3 py-1.5 bg-slate-900/90 backdrop-blur-md text-white hover:bg-slate-800 text-xs font-semibold rounded-xl shadow-lg border border-white/20 flex items-center gap-1.5 transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
            <span>Undo AI Action</span>
          </button>
        )}

        {/* AI Commander Quick Pill */}
        <button
          type="button"
          onClick={() => setIsCleanupModalOpen(true)}
          className="px-3 py-1.5 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-1.5 transition-all hover:scale-105"
          title="Open Unrestricted AI Commander"
        >
          <Zap className="w-3.5 h-3.5 text-amber-300" />
          <span>AI Commander</span>
        </button>

        {/* Desktop App Install Pill */}
        <button
          id="desktop-app-install-floating-pill"
          type="button"
          onClick={() => setIsDesktopInstallOpen(true)}
          className="px-2.5 py-1.5 glass hover:bg-white/80 text-slate-700 hover:text-indigo-900 text-xs font-semibold rounded-xl shadow-xs border border-white/70 flex items-center gap-1.5 transition-all"
          title="Save as Desktop App (Mac / Windows / PWA)"
        >
          <Monitor className="w-3.5 h-3.5 text-indigo-600" />
          <span className="hidden sm:inline">Desktop App</span>
        </button>

        {/* Customization Pill */}
        <button
          type="button"
          onClick={() => setIsCustomizationModalOpen(true)}
          className="p-1.5 glass hover:bg-white/80 text-slate-700 hover:text-indigo-900 rounded-xl shadow-xs border border-white/70 transition-all"
          title="Customize Theme & Sections"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>

        {/* Shortcuts Pill */}
        <button
          id="keyboard-shortcuts-pill"
          type="button"
          onClick={() => setShowShortcutsGuide(!showShortcutsGuide)}
          className="px-2.5 py-1.5 glass hover:bg-white/80 text-slate-700 hover:text-indigo-900 text-xs font-medium rounded-xl shadow-xs border border-white/70 flex items-center gap-1.5 transition-all"
          title="View Keyboard Shortcuts (?)"
        >
          <Keyboard className="w-3.5 h-3.5 text-indigo-600" />
          <span className="hidden sm:inline">Shortcuts</span>
        </button>
      </div>

      {/* Toast Feedback Notification Banner */}
      {toastMessage && (
        <div
          id="toast-notification"
          className="fixed bottom-14 right-6 bg-slate-900/90 backdrop-blur-xl text-white px-4 py-2.5 rounded-2xl shadow-2xl border border-white/20 text-xs font-medium flex items-center gap-2.5 z-50 animate-in fade-in slide-in-from-bottom-2 duration-200"
        >
          <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="ml-2 text-slate-400 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Keyboard Shortcuts Dialog */}
      {showShortcutsGuide && (
        <div
          className="fixed inset-0 bg-slate-900/30 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in"
          onClick={() => setShowShortcutsGuide(false)}
        >
          <div
            className="glass-modal rounded-3xl shadow-2xl border border-white/80 max-w-sm w-full p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-indigo-100/60 pb-2">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Keyboard className="w-4 h-4 text-indigo-600" />
                Keyboard & Gesture Controls
              </h3>
              <button
                type="button"
                onClick={() => setShowShortcutsGuide(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-white/40"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs space-y-2 text-slate-700">
              <div className="flex items-center justify-between">
                <span>Next / Previous Email</span>
                <span className="font-mono bg-white/70 px-1.5 py-0.5 rounded-md border border-white/80 text-indigo-700 font-semibold shadow-2xs">
                  J / K
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Archive Conversation</span>
                <span className="font-mono bg-white/70 px-1.5 py-0.5 rounded-md border border-white/80 text-indigo-700 font-semibold shadow-2xs">
                  E
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Move to Trash</span>
                <span className="font-mono bg-white/70 px-1.5 py-0.5 rounded-md border border-white/80 text-indigo-700 font-semibold shadow-2xs">
                  D
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Toggle Flag / Star</span>
                <span className="font-mono bg-white/70 px-1.5 py-0.5 rounded-md border border-white/80 text-indigo-700 font-semibold shadow-2xs">
                  S
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Compose New Message</span>
                <span className="font-mono bg-white/70 px-1.5 py-0.5 rounded-md border border-white/80 text-indigo-700 font-semibold shadow-2xs">
                  C
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Distraction-Free Zen Mode</span>
                <span className="font-mono bg-white/70 px-1.5 py-0.5 rounded-md border border-white/80 text-indigo-700 font-semibold shadow-2xs">
                  Z
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Distraction-Free Full-Screen Zen View */}
      {isDistractionFree && selectedEmail && (
        <DistractionFreeView
          email={selectedEmail}
          onClose={() => setIsDistractionFree(false)}
          onArchive={handleArchive}
          onDelete={handleDelete}
          onToggleFlag={handleToggleFlag}
          onNextEmail={() => {
            const idx = currentFolderEmails.findIndex(
              (m) => m.id === selectedEmail.id
            );
            if (idx >= 0 && idx < currentFolderEmails.length - 1) {
              setSelectedEmailId(currentFolderEmails[idx + 1].id);
            }
          }}
          onPrevEmail={() => {
            const idx = currentFolderEmails.findIndex(
              (m) => m.id === selectedEmail.id
            );
            if (idx > 0) {
              setSelectedEmailId(currentFolderEmails[idx - 1].id);
            }
          }}
          onSendReply={handleSendReply}
        />
      )}

      {/* AI Inbox Agent & Commander Modal (With Unrestricted Actions) */}
      <AIAgentCleanupModal
        isOpen={isCleanupModalOpen}
        onClose={() => setIsCleanupModalOpen(false)}
        emails={emails}
        onExecuteProposal={handleExecuteCleanupProposal}
        onExecuteOmniActions={handleExecuteOmniActions}
        lastExecutedAction={lastExecutedAction}
        onUndoLastAction={handleUndoLastAction}
        customization={customization}
        customFolders={customization.customFolders}
      />

      {/* Outlook Rules Engine Modal */}
      <RulesEngineModal
        isOpen={isRulesModalOpen}
        onClose={() => setIsRulesModalOpen(false)}
        rules={rules}
        onToggleRule={handleToggleRule}
        onAddRule={handleAddRule}
        onDeleteRule={handleDeleteRule}
        onRunRulesNow={handleRunRulesNow}
      />

      {/* New Message / Compose Modal */}
      <ComposeModal
        isOpen={isComposeModalOpen}
        onClose={() => setIsComposeModalOpen(false)}
        accounts={accounts}
        onSendEmail={handleSendNewEmail}
      />

      {/* Add Account Across Any Platform Modal */}
      <AddAccountModal
        isOpen={isAddAccountModalOpen}
        onClose={() => setIsAddAccountModalOpen(false)}
        onAddAccount={handleAddAccount}
        connectedAccounts={accounts}
      />

      {/* Personality & Customization Modal */}
      <CustomizationModal
        isOpen={isCustomizationModalOpen}
        onClose={() => setIsCustomizationModalOpen(false)}
        customization={customization}
        onUpdateCustomization={setCustomization}
        privacy={privacy}
        onUpdatePrivacy={setPrivacy}
        onResetToDefaults={handleResetToDefaults}
        fullVaultData={{ emails, accounts, rules, customization, privacy }}
        onRestoreVault={handleRestoreVault}
        onClearToCleanSlate={handleClearToCleanSlate}
        onLoadDemoData={handleLoadDemoData}
      />

      {/* Desktop App Installation Guide Modal */}
      <DesktopInstallModal
        isOpen={isDesktopInstallOpen}
        onClose={() => setIsDesktopInstallOpen(false)}
      />
    </div>
  );
}

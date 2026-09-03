export type AccountProvider =
  | 'outlook'
  | 'icloud'
  | 'work'
  | 'gmail'
  | 'yahoo'
  | 'proton'
  | 'imap'
  | 'custom';

export interface EmailAccount {
  id: string;
  name: string;
  email: string;
  provider: AccountProvider;
  color: string;
  unreadCount: number;
  syncStatus?: 'synced' | 'connecting' | 'idle';
  lastSynced?: string;
  customHost?: string;
  customPort?: number;
}

export type MailFolder =
  | 'inbox'
  | 'archive'
  | 'receipts'
  | 'newsletters'
  | 'sent'
  | 'trash'
  | 'drafts'
  | 'vip'
  | string;

export type EmailCategory =
  | 'Primary'
  | 'Updates'
  | 'Receipts'
  | 'Promotions'
  | 'Social'
  | string;

export interface CustomFolder {
  id: string;
  name: string;
  iconName: string;
  color: string;
  isCustom: boolean;
  isVisible: boolean;
  ruleId?: string;
}

export type PersonalityTheme =
  | 'nordic'
  | 'obsidian'
  | 'lavender'
  | 'emerald'
  | 'sunset'
  | 'slate';

export interface EnabledFunctions {
  aiAgent: boolean;
  uninhibitedMode: boolean; // Direct action execution with zero pushback
  rulesEngine: boolean;
  smartCategories: boolean;
  aiSummaries: boolean;
  calendarSync: boolean;
  keyboardShortcuts: boolean;
  swipeGestures: boolean;
  distractionFree: boolean;
}

export interface CustomizationSettings {
  theme: PersonalityTheme;
  glassIntensity: 'subtle' | 'medium' | 'deep';
  density: 'compact' | 'comfortable' | 'spacious';
  customFolders: CustomFolder[];
  enabledFunctions: EnabledFunctions;
}

export interface PrivacySettings {
  zeroKnowledgeEnabled: boolean;
  persistenceEnabled: boolean;
  telemetryDisabled: boolean;
  localEncryptionPassphraseSet: boolean;
  lastBackupDate?: string;
}

export interface AISummary {
  summary: string;
  keyPoints: string[];
  actionItems: string[];
  urgency: 'urgent' | 'normal' | 'low';
  category: string;
  suggestedReplies: string[];
  generatedAt?: string;
}

export interface EmailAttachment {
  name: string;
  size: string;
  type: string;
}

export interface CalendarInvite {
  eventTitle: string;
  time: string;
  location: string;
  status?: 'pending' | 'accepted' | 'declined';
}

export interface Email {
  id: string;
  accountId: string;
  accountName: string;
  sender: string;
  senderEmail: string;
  avatar?: string;
  recipient: string;
  recipientEmail: string;
  subject: string;
  preview: string;
  body: string;
  date: string;
  timestamp: number;
  isRead: boolean;
  isFlagged: boolean;
  isPinned?: boolean;
  folder: MailFolder;
  category: EmailCategory;
  urgency: 'urgent' | 'normal' | 'low';
  labels?: string[];
  aiSummary?: AISummary;
  attachments?: EmailAttachment[];
  calendarInvite?: CalendarInvite;
}

export type ConditionField = 'sender' | 'subject' | 'category' | 'body';
export type ConditionOperator = 'contains' | 'equals' | 'startsWith' | 'notContains';
export type ActionType = 'move' | 'archive' | 'delete' | 'flag' | 'markRead';

export interface EmailRule {
  id: string;
  name: string;
  conditionField: ConditionField;
  conditionOperator: ConditionOperator;
  conditionValue: string;
  actionType: ActionType;
  targetFolder?: string;
  enabled: boolean;
  explanation?: string;
  appliedCount?: number;
}

export interface CleanupProposal {
  id: string;
  title: string;
  description: string;
  actionType: ActionType;
  targetFolder?: string;
  emailIds: string[];
  impactLevel: 'high' | 'medium' | 'low';
  safetyNote: string;
  status: 'pending' | 'approved' | 'rejected' | 'completed';
}

export type FilterTab = 'focused' | 'other' | 'all' | 'unread' | 'flagged' | 'receipts';

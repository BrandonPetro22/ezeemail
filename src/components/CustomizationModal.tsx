import React, { useState } from 'react';
import {
  X,
  Palette,
  Sliders,
  FolderPlus,
  Trash2,
  Eye,
  EyeOff,
  Shield,
  Download,
  Upload,
  Sparkles,
  Zap,
  Check,
  RotateCcw,
  SlidersHorizontal,
  Lock,
} from 'lucide-react';
import {
  CustomizationSettings,
  PrivacySettings,
  CustomFolder,
  PersonalityTheme,
} from '../types';
import {
  createEncryptedBackupFile,
  restoreEncryptedBackupFile,
} from '../services/cryptoVault';

interface CustomizationModalProps {
  isOpen: boolean;
  onClose: () => void;
  customization: CustomizationSettings;
  onUpdateCustomization: (updated: CustomizationSettings) => void;
  privacy: PrivacySettings;
  onUpdatePrivacy: (updated: PrivacySettings) => void;
  onResetToDefaults: () => void;
  fullVaultData: any;
  onRestoreVault: (restoredData: any) => void;
  onClearToCleanSlate?: () => void;
  onLoadDemoData?: () => void;
}

const THEMES: { id: PersonalityTheme; name: string; desc: string; previewColor: string; bgClass: string }[] = [
  {
    id: 'nordic',
    name: 'Nordic Ice',
    desc: 'Crisp, high-contrast daylight blue and pure frosted white',
    previewColor: '#3b82f6',
    bgClass: 'from-slate-50 via-sky-50 to-blue-100',
  },
  {
    id: 'obsidian',
    name: 'Obsidian Night',
    desc: 'Deep graphite dark workstation with sleek neon accents',
    previewColor: '#6366f1',
    bgClass: 'from-slate-950 via-slate-900 to-indigo-950 text-slate-100',
  },
  {
    id: 'lavender',
    name: 'Twilight Lavender',
    desc: 'Soothing amethyst and violet ambient workspace',
    previewColor: '#8b5cf6',
    bgClass: 'from-purple-50 via-fuchsia-50 to-indigo-100',
  },
  {
    id: 'emerald',
    name: 'Emerald Horizon',
    desc: 'Organic forest green and calming botanical slate',
    previewColor: '#10b981',
    bgClass: 'from-emerald-50 via-teal-50 to-slate-100',
  },
  {
    id: 'sunset',
    name: 'Sunset Ember',
    desc: 'Warm terracotta and golden twilight glow',
    previewColor: '#f97316',
    bgClass: 'from-amber-50 via-orange-50 to-rose-100',
  },
  {
    id: 'slate',
    name: 'Clean Studio Slate',
    desc: 'Minimalist industrial monochrome with neutral borders',
    previewColor: '#64748b',
    bgClass: 'from-stone-50 via-slate-50 to-zinc-100',
  },
];

const FOLDER_COLORS = [
  '#4f46e5',
  '#059669',
  '#d97706',
  '#dc2626',
  '#7c3aed',
  '#0891b2',
  '#db2777',
];

export const CustomizationModal: React.FC<CustomizationModalProps> = ({
  isOpen,
  onClose,
  customization,
  onUpdateCustomization,
  privacy,
  onUpdatePrivacy,
  onResetToDefaults,
  fullVaultData,
  onRestoreVault,
  onClearToCleanSlate,
  onLoadDemoData,
}) => {
  const [activeTab, setActiveTab] = useState<'appearance' | 'sections' | 'features' | 'privacy'>('appearance');
  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderColor, setNewFolderColor] = useState('#4f46e5');
  const [backupMessage, setBackupMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAddFolder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;

    const newFolder: CustomFolder = {
      id: `folder-${Date.now()}`,
      name: newFolderName.trim(),
      color: newFolderColor,
      iconName: 'folder',
      isCustom: true,
      isVisible: true,
    };

    onUpdateCustomization({
      ...customization,
      customFolders: [...customization.customFolders, newFolder],
    });
    setNewFolderName('');
  };

  const handleToggleFolderVisibility = (id: string) => {
    const updated = customization.customFolders.map((f) =>
      f.id === id ? { ...f, isVisible: !f.isVisible } : f
    );
    onUpdateCustomization({ ...customization, customFolders: updated });
  };

  const handleRemoveFolder = (id: string) => {
    const updated = customization.customFolders.filter((f) => f.id !== id);
    onUpdateCustomization({ ...customization, customFolders: updated });
  };

  const handleToggleFunction = (key: keyof typeof customization.enabledFunctions) => {
    onUpdateCustomization({
      ...customization,
      enabledFunctions: {
        ...customization.enabledFunctions,
        [key]: !customization.enabledFunctions[key],
      },
    });
  };

  // Zero-knowledge backup export
  const handleExportBackup = async () => {
    try {
      const blob = await createEncryptedBackupFile(fullVaultData);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `EZEEMAIL-encrypted-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setBackupMessage('Encrypted backup downloaded successfully!');
      setTimeout(() => setBackupMessage(null), 3000);
    } catch (err) {
      console.error('Backup export failed:', err);
      setBackupMessage('Backup export encountered an error.');
    }
  };

  // Restore backup
  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string;
        const restored = await restoreEncryptedBackupFile(text);
        onRestoreVault(restored);
        setBackupMessage('Backup restored successfully!');
        setTimeout(() => setBackupMessage(null), 3000);
      } catch (err) {
        console.error('Failed to restore backup:', err);
        setBackupMessage('Failed to decrypt/restore backup. Invalid file format.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div
      id="customization-modal-overlay"
      className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200"
    >
      <div
        id="customization-modal-container"
        className="bg-white/95 backdrop-blur-xl w-full max-w-2xl rounded-3xl shadow-2xl border border-white/80 overflow-hidden flex flex-col max-h-[88vh] animate-in zoom-in-95 duration-150 text-slate-800"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200/80 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-2xl bg-indigo-600 text-white shadow-xs">
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 tracking-tight">
                Customize EZEEMAIL
              </h2>
              <p className="text-xs text-slate-500">
                Personalize themes, custom mailbox sections, and uninhibited AI powers
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 px-6 pt-2.5 bg-white gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('appearance')}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'appearance'
                ? 'border-indigo-600 text-indigo-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Personality & Themes</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('sections')}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'sections'
                ? 'border-indigo-600 text-indigo-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FolderPlus className="w-3.5 h-3.5" />
            <span>Custom Sections ({customization.customFolders.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('features')}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'features'
                ? 'border-indigo-600 text-indigo-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-amber-500" />
            <span>AI & Functions</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('privacy')}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'privacy'
                ? 'border-indigo-600 text-indigo-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Shield className="w-3.5 h-3.5 text-emerald-600" />
            <span>Privacy & Vault</span>
          </button>
        </div>

        {/* Tab Contents */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 hide-scroll">
          {/* 1. Appearance & Theme Tab */}
          {activeTab === 'appearance' && (
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Personality Theme
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {THEMES.map((theme) => {
                    const isSelected = customization.theme === theme.id;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() =>
                          onUpdateCustomization({ ...customization, theme: theme.id })
                        }
                        className={`p-3.5 rounded-2xl border text-left transition-all relative ${
                          isSelected
                            ? 'border-indigo-600 ring-2 ring-indigo-600/20 bg-indigo-50/50 shadow-xs'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: theme.previewColor }}
                          />
                          {isSelected && <Check className="w-4 h-4 text-indigo-600" />}
                        </div>
                        <div className="text-xs font-bold text-slate-900">{theme.name}</div>
                        <div className="text-[11px] text-slate-500 leading-tight mt-1">
                          {theme.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Glass & Density Controls */}
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Frosted Glass Depth
                  </label>
                  <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl">
                    {(['subtle', 'medium', 'deep'] as const).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() =>
                          onUpdateCustomization({ ...customization, glassIntensity: g })
                        }
                        className={`py-1.5 text-xs font-semibold rounded-lg capitalize transition-all ${
                          customization.glassIntensity === g
                            ? 'bg-white text-indigo-950 shadow-xs'
                            : 'text-slate-500 hover:text-slate-900'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Inbox List Density
                  </label>
                  <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl">
                    {(['compact', 'comfortable', 'spacious'] as const).map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() =>
                          onUpdateCustomization({ ...customization, density: d })
                        }
                        className={`py-1.5 text-xs font-semibold rounded-lg capitalize transition-all ${
                          customization.density === d
                            ? 'bg-white text-indigo-950 shadow-xs'
                            : 'text-slate-500 hover:text-slate-900'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. Custom Sections / Folders Tab */}
          {activeTab === 'sections' && (
            <div className="space-y-4">
              <div className="text-xs text-slate-500">
                Add your own custom mailbox sections (e.g. "Tax 2026", "Family", "Travel", "Clients"). You can route emails or rules into them directly.
              </div>

              {/* Add Folder Form */}
              <form onSubmit={handleAddFolder} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <div className="text-xs font-bold text-slate-800">Add New Section / Folder</div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    placeholder="e.g. Travel & Itineraries, Tax 2026, Client Work"
                    className="flex-1 px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl text-slate-800 focus:outline-none focus:border-indigo-500"
                  />
                  <div className="flex items-center gap-1">
                    {FOLDER_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setNewFolderColor(c)}
                        className={`w-5 h-5 rounded-full transition-transform ${
                          newFolderColor === c ? 'scale-125 ring-2 ring-slate-800' : 'hover:scale-110'
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                  <button
                    type="submit"
                    disabled={!newFolderName.trim()}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl transition-colors disabled:opacity-50 flex items-center gap-1"
                  >
                    <FolderPlus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>
              </form>

              {/* Existing Custom Folders */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Active Sections
                </div>
                {customization.customFolders.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-400 border border-dashed border-slate-300 rounded-2xl">
                    No custom sections created yet. Add one above to organize custom topics.
                  </div>
                ) : (
                  customization.customFolders.map((folder) => (
                    <div
                      key={folder.id}
                      className="p-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: folder.color }}
                        />
                        <span className="text-xs font-semibold text-slate-800">
                          {folder.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleToggleFolderVisibility(folder.id)}
                          className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                          title={folder.isVisible ? 'Hide from sidebar' : 'Show in sidebar'}
                        >
                          {folder.isVisible ? (
                            <Eye className="w-3.5 h-3.5" />
                          ) : (
                            <EyeOff className="w-3.5 h-3.5 text-slate-300" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveFolder(folder.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete folder"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 3. AI & Function Toggles */}
          {activeTab === 'features' && (
            <div className="space-y-4">
              {/* Highlight: Uninhibited AI Mode */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50 to-indigo-50 border border-amber-200/80 shadow-xs">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <div className="p-2 rounded-xl bg-amber-500 text-white shadow-xs mt-0.5">
                      <Zap className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        <span>Uninhibited AI Direct Action (No Limits)</span>
                        <span className="text-[10px] bg-amber-200 text-amber-900 font-bold px-1.5 py-0.2 rounded-full">
                          POWER USER
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                        When enabled, the AI Agent executes actions (deleting emails, labeling, creating rules, organizing folders) directly as instructed with zero refusals or artificial limitations. An instant Undo banner is always provided.
                      </div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={customization.enabledFunctions.uninhibitedMode}
                    onChange={() => handleToggleFunction('uninhibitedMode')}
                    className="w-5 h-5 accent-indigo-600 rounded cursor-pointer mt-1"
                  />
                </div>
              </div>

              {/* Standard Function Switches */}
              <div className="space-y-2">
                {[
                  {
                    key: 'aiAgent',
                    title: 'AI Inbox Cleanup & Triage Agent',
                    desc: 'Scans inboxes to detect newsletter subscriptions, billing receipts, and inbox clutter',
                  },
                  {
                    key: 'rulesEngine',
                    title: 'Automated Rules Engine',
                    desc: 'Outlook-grade conditional rules that automatically route, flag, or triage matching emails',
                  },
                  {
                    key: 'aiSummaries',
                    title: 'Executive AI Summaries',
                    desc: 'Generates concise key points, urgency assessment, and action item checklists for emails',
                  },
                  {
                    key: 'smartCategories',
                    title: 'Smart Category Tabs',
                    desc: 'Focused vs Other inbox filtering with Receipts and Newsletter segregation',
                  },
                  {
                    key: 'distractionFree',
                    title: 'Distraction-Free Reading Mode',
                    desc: 'Zen-focus reading pane with typography scaling and ambient sounds',
                  },
                  {
                    key: 'keyboardShortcuts',
                    title: 'Fast Keyboard Shortcuts',
                    desc: 'J/K navigation, E to archive, D to delete, S to flag, C to compose',
                  },
                  {
                    key: 'swipeGestures',
                    title: 'Swipe / Gesture Actions',
                    desc: 'Swipe left to delete/trash, swipe right to archive or mark read',
                  },
                ].map(({ key, title, desc }) => (
                  <div
                    key={key}
                    className="p-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between hover:bg-slate-50 transition-colors"
                  >
                    <div>
                      <div className="text-xs font-semibold text-slate-800">{title}</div>
                      <div className="text-[11px] text-slate-500">{desc}</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={Boolean(
                        customization.enabledFunctions[
                          key as keyof typeof customization.enabledFunctions
                        ]
                      )}
                      onChange={() =>
                        handleToggleFunction(
                          key as keyof typeof customization.enabledFunctions
                        )
                      }
                      className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. Zero-Knowledge Privacy & Backups */}
          {activeTab === 'privacy' && (
            <div className="space-y-4">
              <div className="p-4 bg-emerald-50/80 border border-emerald-200 rounded-2xl text-xs text-emerald-900 space-y-2">
                <div className="flex items-center gap-2 font-bold text-emerald-950">
                  <Shield className="w-4 h-4 text-emerald-600" />
                  <span>Zero-Knowledge Architecture Guarantee</span>
                </div>
                <p className="text-[11px] leading-relaxed">
                  EZEEMAIL does not save your personal emails on remote tracking servers. All local storage is encrypted using browser Web Crypto AES-256-GCM. We cannot read your emails, and we don't sell your data.
                </p>
              </div>

              {/* Persistence setting */}
              <div className="p-3.5 rounded-2xl border border-slate-200 bg-white flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-slate-900">
                    Encrypted Local Persistence
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Saves your accounts, rules, and preferences in your browser's encrypted vault across restarts.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={privacy.persistenceEnabled}
                  onChange={(e) =>
                    onUpdatePrivacy({
                      ...privacy,
                      persistenceEnabled: e.target.checked,
                    })
                  }
                  className="w-5 h-5 accent-indigo-600 rounded cursor-pointer"
                />
              </div>

              {/* Encrypted Backup & Restore */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-3">
                <div className="text-xs font-bold text-slate-800">
                  Encrypted Vault Backup & Restore
                </div>
                <p className="text-[11px] text-slate-500">
                  Export an encrypted backup file to safely transfer your EZEEMAIL setup, connected accounts, and custom rules to another browser or device.
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleExportBackup}
                    className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-all"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Encrypted Backup</span>
                  </button>

                  <label className="px-3.5 py-2 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 font-semibold text-xs rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer transition-all">
                    <Upload className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Restore From Backup</span>
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleImportBackup}
                      className="hidden"
                    />
                  </label>
                </div>

                {backupMessage && (
                  <div className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200 animate-in fade-in">
                    {backupMessage}
                  </div>
                )}
              </div>

              {/* Clean Slate & Demo Controls */}
              <div className="p-4 rounded-2xl border border-rose-200/80 bg-rose-50/40 space-y-3">
                <div className="text-xs font-bold text-rose-950">
                  Data Reset & Mailbox Management
                </div>
                <p className="text-[11px] text-rose-800/80 leading-relaxed">
                  Start fresh with a pristine empty mailbox, or load sample demo messages to test filters and rules.
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {onClearToCleanSlate && (
                    <button
                      type="button"
                      onClick={onClearToCleanSlate}
                      className="px-3 py-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-all"
                    >
                      Wipe Data & Start Clean Slate
                    </button>
                  )}

                  {onLoadDemoData && (
                    <button
                      type="button"
                      onClick={onLoadDemoData}
                      className="px-3 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 font-semibold text-xs rounded-xl shadow-xs transition-all"
                    >
                      Load Sample Demo Emails
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Reset & Done */}
        <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between">
          <button
            type="button"
            onClick={onResetToDefaults}
            className="text-xs font-medium text-slate-500 hover:text-slate-800 flex items-center gap-1 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to Defaults</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all"
          >
            Save & Close
          </button>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import {
  Mail,
  ShieldCheck,
  Zap,
  ArrowRight,
  Plus,
  Sparkles,
  Lock,
  Layers,
  KeyRound,
} from 'lucide-react';
import { EmailAccount } from '../types';

interface WelcomeOnboardingProps {
  onConnectAccount: (account: EmailAccount) => void;
  onLoadDemoData: () => void;
}

export const WelcomeOnboarding: React.FC<WelcomeOnboardingProps> = ({
  onConnectAccount,
  onLoadDemoData,
}) => {
  const [selectedProvider, setSelectedProvider] = useState<
    'gmail' | 'outlook' | 'icloud' | 'yahoo' | 'custom'
  >('gmail');
  const [emailAddress, setEmailAddress] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [accountNickname, setAccountNickname] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const providerConfigs = {
    gmail: {
      name: 'Google Gmail / Workspace',
      color: 'from-red-500 to-rose-600',
      badge: 'OAuth 2.0 / IMAP',
      defaultPort: 993,
    },
    outlook: {
      name: 'Microsoft 365 / Outlook',
      color: 'from-blue-600 to-sky-600',
      badge: 'Exchange / Graph',
      defaultPort: 993,
    },
    icloud: {
      name: 'Apple iCloud Mail',
      color: 'from-sky-500 to-indigo-600',
      badge: 'App-Specific Password',
      defaultPort: 993,
    },
    yahoo: {
      name: 'Yahoo Mail',
      color: 'from-purple-600 to-violet-700',
      badge: 'App Password / IMAP',
      defaultPort: 993,
    },
    custom: {
      name: 'Custom IMAP / SMTP Server',
      color: 'from-emerald-600 to-teal-700',
      badge: 'Private Server',
      defaultPort: 993,
    },
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!emailAddress.trim() || !emailAddress.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    const providerName =
      accountNickname.trim() ||
      (selectedProvider === 'gmail'
        ? 'Personal Gmail'
        : selectedProvider === 'outlook'
        ? 'Work Outlook'
        : selectedProvider === 'icloud'
        ? 'iCloud Mail'
        : 'My Mailbox');

    const newAccount: EmailAccount = {
      id: `acc-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      name: providerName,
      email: emailAddress.trim().toLowerCase(),
      provider: selectedProvider,
      unreadCount: 0,
      color:
        selectedProvider === 'gmail'
          ? '#ef4444'
          : selectedProvider === 'outlook'
          ? '#2563eb'
          : selectedProvider === 'icloud'
          ? '#0284c7'
          : selectedProvider === 'yahoo'
          ? '#7c3aed'
          : '#059669',
      syncStatus: 'synced',
    };

    onConnectAccount(newAccount);
  };

  return (
    <div
      id="ezeemail-onboarding-screen"
      className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-slate-100 font-sans relative overflow-hidden"
    >
      {/* Ambient background glow */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-2xl bg-white/10 dark:bg-slate-900/80 backdrop-blur-2xl border border-white/20 dark:border-white/10 rounded-3xl shadow-2xl overflow-hidden z-10 flex flex-col">
        {/* Top Header Banner */}
        <div className="p-8 pb-6 border-b border-white/10 text-center relative">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 shadow-xl mb-4">
            <Mail className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Welcome to EZEEMAIL
          </h1>
          <p className="text-sm text-slate-300 mt-1.5 max-w-md mx-auto leading-relaxed">
            Your private, unified email powerhouse. Zero trackers, zero knowledge, and unrestricted AI automation.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2.5 mt-4">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300 bg-emerald-950/60 border border-emerald-500/30 px-3 py-1 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Clean Slate • 100% Private Vault
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-300 bg-indigo-950/60 border border-indigo-500/30 px-3 py-1 rounded-full">
              <Zap className="w-3.5 h-3.5 text-amber-300" />
              Unrestricted AI Commander
            </span>
          </div>
        </div>

        {/* Step: Connect First Account Form */}
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div>
            <label className="block text-xs font-bold text-slate-200 uppercase tracking-wider mb-2.5">
              1. Select Your Email Provider
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {(
                [
                  { id: 'gmail', label: 'Gmail' },
                  { id: 'outlook', label: 'Outlook / 365' },
                  { id: 'icloud', label: 'Apple iCloud' },
                  { id: 'yahoo', label: 'Yahoo' },
                  { id: 'custom', label: 'Custom IMAP' },
                ] as const
              ).map((prov) => (
                <button
                  key={prov.id}
                  type="button"
                  onClick={() => setSelectedProvider(prov.id)}
                  className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-1 ${
                    selectedProvider === prov.id
                      ? 'border-indigo-400 bg-indigo-600/30 text-white shadow-lg ring-2 ring-indigo-500/40'
                      : 'border-white/10 bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <span className="text-xs font-semibold">{prov.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-slate-200 uppercase tracking-wider">
                2. Connect Your Mailbox
              </label>
              <span className="text-[11px] text-indigo-300 font-medium">
                {providerConfigs[selectedProvider].badge}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] text-slate-300 font-medium block mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={emailAddress}
                  onChange={(e) => setEmailAddress(e.target.value)}
                  placeholder="e.g. name@domain.com"
                  className="w-full px-3.5 py-2.5 bg-slate-900/90 border border-white/20 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-slate-500"
                />
              </div>

              <div>
                <label className="text-[11px] text-slate-300 font-medium block mb-1">
                  Your Name / Display Name
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Alex Morgan"
                  className="w-full px-3.5 py-2.5 bg-slate-900/90 border border-white/20 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-slate-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] text-slate-300 font-medium block mb-1">
                  Mailbox Label (Optional)
                </label>
                <input
                  type="text"
                  value={accountNickname}
                  onChange={(e) => setAccountNickname(e.target.value)}
                  placeholder="e.g. Personal, Work, or Primary"
                  className="w-full px-3.5 py-2.5 bg-slate-900/90 border border-white/20 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-slate-500"
                />
              </div>

              <div>
                <label className="text-[11px] text-slate-300 font-medium block mb-1">
                  App Password / Passphrase
                </label>
                <input
                  type="password"
                  value={passphrase}
                  onChange={(e) => setPassphrase(e.target.value)}
                  placeholder="Client-encrypted in local vault"
                  className="w-full px-3.5 py-2.5 bg-slate-900/90 border border-white/20 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-slate-500"
                />
              </div>
            </div>

            {errorMsg && (
              <div className="text-rose-400 text-xs font-semibold bg-rose-950/50 border border-rose-800/60 p-2.5 rounded-xl">
                {errorMsg}
              </div>
            )}
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
            <button
              type="button"
              onClick={onLoadDemoData}
              className="text-xs text-slate-400 hover:text-slate-200 underline font-medium"
            >
              Want to see sample data first? Load Demo Inbox
            </button>

            <button
              id="get-started-connect-email-btn"
              type="submit"
              className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white font-bold text-sm shadow-xl hover:opacity-95 active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <span>Get Started with Clean Slate</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>

        {/* Security & Zero-Knowledge Note */}
        <div className="p-4 bg-black/30 border-t border-white/10 flex items-center justify-center gap-2 text-[11px] text-slate-400">
          <Lock className="w-3.5 h-3.5 text-emerald-400" />
          <span>Zero-Knowledge Architecture: Your emails and credentials never touch a 3rd-party database.</span>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import {
  Monitor,
  Apple,
  Chrome,
  Download,
  CheckCircle2,
  X,
  ExternalLink,
  Laptop,
  Smartphone,
  Sparkles,
} from 'lucide-react';

interface DesktopInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DesktopInstallModal: React.FC<DesktopInstallModalProps> = ({ isOpen, onClose }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [activePlatform, setActivePlatform] = useState<'chrome' | 'mac' | 'windows' | 'mobile'>('chrome');

  useEffect(() => {
    // Detect if already installed as standalone
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true;
    setIsInstalled(isStandalone);

    // Capture install prompt if fired
    const handler = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handler);
    window.addEventListener('appinstalled', () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    });

    // Detect OS
    const ua = navigator.userAgent.toLowerCase();
    if (/iphone|ipad|ipod|android/.test(ua)) {
      setActivePlatform('mobile');
    } else if (/macintosh|mac os x/.test(ua)) {
      setActivePlatform('mac');
    } else if (/windows/.test(ua)) {
      setActivePlatform('windows');
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
    };
  }, []);

  if (!isOpen) return null;

  const handleTriggerInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-3xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-white/60 dark:border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-200/60 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-indigo-50/50 via-purple-50/30 to-blue-50/50 dark:from-indigo-950/30 dark:via-purple-950/20 dark:to-blue-950/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 flex items-center justify-center text-white shadow-md">
              <Monitor className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>Save EZEEMAIL as a Desktop App</span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300">
                  Native PWA
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Run borderless in its own native window on your Mac Dock or Windows Taskbar
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5 overflow-y-auto">
          {/* Status banner */}
          {isInstalled ? (
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center gap-3 text-emerald-800 dark:text-emerald-200">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              <div className="text-xs">
                <span className="font-bold">EZEEMAIL is already running in Desktop App mode!</span>
                <p className="text-emerald-700/80 dark:text-emerald-300/80 mt-0.5">
                  You have full window controls, keyboard shortcuts, and standalone performance.
                </p>
              </div>
            </div>
          ) : deferredPrompt ? (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white flex items-center justify-between shadow-lg">
              <div>
                <div className="font-bold text-sm flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>One-Click Desktop Install Ready</span>
                </div>
                <div className="text-xs text-indigo-100 mt-0.5">
                  Your browser supports instant standalone desktop installation.
                </div>
              </div>
              <button
                type="button"
                onClick={handleTriggerInstall}
                className="px-4 py-2 bg-white text-indigo-900 font-bold text-xs rounded-xl shadow-md hover:bg-indigo-50 transition-all flex items-center gap-1.5 active:scale-95 flex-shrink-0"
              >
                <Download className="w-3.5 h-3.5 text-indigo-600" />
                <span>Install Now</span>
              </button>
            </div>
          ) : null}

          {/* Platform Switcher */}
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 block">
              Choose your operating system / browser:
            </label>
            <div className="grid grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => setActivePlatform('chrome')}
                className={`p-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition-all ${
                  activePlatform === 'chrome'
                    ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/50 text-indigo-900 dark:text-indigo-200 shadow-xs'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <Chrome className="w-4 h-4 text-amber-500" />
                <span>Chrome / Brave</span>
              </button>

              <button
                type="button"
                onClick={() => setActivePlatform('mac')}
                className={`p-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition-all ${
                  activePlatform === 'mac'
                    ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/50 text-indigo-900 dark:text-indigo-200 shadow-xs'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <Apple className="w-4 h-4 text-slate-800 dark:text-white" />
                <span>Mac (Safari)</span>
              </button>

              <button
                type="button"
                onClick={() => setActivePlatform('windows')}
                className={`p-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition-all ${
                  activePlatform === 'windows'
                    ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/50 text-indigo-900 dark:text-indigo-200 shadow-xs'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <Laptop className="w-4 h-4 text-blue-600" />
                <span>Windows / Edge</span>
              </button>

              <button
                type="button"
                onClick={() => setActivePlatform('mobile')}
                className={`p-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition-all ${
                  activePlatform === 'mobile'
                    ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/50 text-indigo-900 dark:text-indigo-200 shadow-xs'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <Smartphone className="w-4 h-4 text-emerald-600" />
                <span>iPhone / Android</span>
              </button>
            </div>
          </div>

          {/* Guide Steps per platform */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-3">
            {activePlatform === 'chrome' && (
              <>
                <div className="font-semibold text-xs text-slate-900 dark:text-white">
                  How to install in Google Chrome, Brave, or Chromium:
                </div>
                <ol className="text-xs text-slate-600 dark:text-slate-300 space-y-2.5 list-decimal list-inside leading-relaxed">
                  <li>
                    Look at the right side of the address bar at the top of your browser.
                  </li>
                  <li>
                    Click the <strong className="text-indigo-600 dark:text-indigo-400">Install icon</strong> (computer screen with down arrow) or click the <strong>three dots (⋮)</strong> menu in the upper right.
                  </li>
                  <li>
                    Select <strong className="text-slate-900 dark:text-white">"Install EZEEMAIL"</strong> (or <em>"Cast, save, and share" → "Install page as app"</em>).
                  </li>
                  <li>
                    Click <strong>Install</strong>. EZEEMAIL will pop open in its own clean, frameless desktop window and appear in your <strong>Mac Dock</strong> or <strong>Windows Taskbar</strong>.
                  </li>
                </ol>
              </>
            )}

            {activePlatform === 'mac' && (
              <>
                <div className="font-semibold text-xs text-slate-900 dark:text-white">
                  How to add to Dock on macOS (Safari):
                </div>
                <ol className="text-xs text-slate-600 dark:text-slate-300 space-y-2.5 list-decimal list-inside leading-relaxed">
                  <li>
                    Open the EZEEMAIL link in <strong>Safari</strong> on macOS Sonoma or newer.
                  </li>
                  <li>
                    In the top Apple menu bar, click <strong className="text-indigo-600 dark:text-indigo-400">File</strong> → <strong className="text-indigo-600 dark:text-indigo-400">Add to Dock...</strong>
                  </li>
                  <li>
                    Name it <strong>EZEEMAIL</strong> and click <strong>Add</strong>.
                  </li>
                  <li>
                    Safari transforms it into a true native Mac app with its own dock icon, notifications, and completely separate window!
                  </li>
                </ol>
              </>
            )}

            {activePlatform === 'windows' && (
              <>
                <div className="font-semibold text-xs text-slate-900 dark:text-white">
                  How to install in Microsoft Edge or Windows:
                </div>
                <ol className="text-xs text-slate-600 dark:text-slate-300 space-y-2.5 list-decimal list-inside leading-relaxed">
                  <li>
                    Open the link in <strong>Microsoft Edge</strong>.
                  </li>
                  <li>
                    Click the <strong>Apps icon</strong> in the address bar, or click <strong>Settings and more (...)</strong> → <strong>Apps</strong> → <strong className="text-indigo-600 dark:text-indigo-400">Install EZEEMAIL</strong>.
                  </li>
                  <li>
                    Check the boxes for <strong>"Pin to taskbar"</strong> and <strong>"Create Desktop shortcut"</strong>.
                  </li>
                  <li>
                    Click <strong>Allow</strong>. EZEEMAIL now launches from your Windows Start Menu and Taskbar without any browser tabs.
                  </li>
                </ol>
              </>
            )}

            {activePlatform === 'mobile' && (
              <>
                <div className="font-semibold text-xs text-slate-900 dark:text-white">
                  How to install on iOS or Android:
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300 space-y-2 leading-relaxed">
                  <p>
                    <strong className="text-slate-900 dark:text-white">Apple iOS (iPhone / iPad):</strong> Tap the <strong>Share</strong> button (box with arrow pointing up) at the bottom of Safari, scroll down, and tap <strong className="text-indigo-600 dark:text-indigo-400">Add to Home Screen</strong>.
                  </p>
                  <p>
                    <strong className="text-slate-900 dark:text-white">Android:</strong> Tap the <strong>three dots (⋮)</strong> menu in Chrome, then tap <strong className="text-indigo-600 dark:text-indigo-400">Install app</strong> or <strong className="text-indigo-600 dark:text-indigo-400">Add to Home screen</strong>.
                  </p>
                </div>
              </>
            )}
          </div>

          {/* Benefits grid */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/40">
              <div className="text-xs font-bold text-indigo-900 dark:text-indigo-200">No URL Bars</div>
              <div className="text-[10px] text-slate-500 mt-0.5">Maximum screen space for reading emails</div>
            </div>
            <div className="p-3 rounded-xl bg-purple-50/50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/40">
              <div className="text-xs font-bold text-purple-900 dark:text-purple-200">Instant Launch</div>
              <div className="text-[10px] text-slate-500 mt-0.5">Launches directly from Dock or Taskbar</div>
            </div>
            <div className="p-3 rounded-xl bg-blue-50/50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/40">
              <div className="text-xs font-bold text-blue-900 dark:text-blue-200">Offline Ready</div>
              <div className="text-[10px] text-slate-500 mt-0.5">Encrypted local vault stays cached</div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-end bg-slate-50/50 dark:bg-slate-900/50">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold text-xs rounded-xl shadow-xs hover:opacity-90 transition-opacity"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
};

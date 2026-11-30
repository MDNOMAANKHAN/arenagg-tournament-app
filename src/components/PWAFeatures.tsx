'use client';

import { useEffect, useState } from 'react';

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
};

function isStandalone() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  return window.matchMedia('(display-mode: standalone)').matches ||
    Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
}

export default function PWAFeatures() {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    setInstalled(isStandalone());

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' })
        .then((registration) => registration.update())
        .catch((error) => console.error('ARENAGG app worker registration failed:', error));
    }

    const onBeforeInstallPrompt = (event: Event) => {
      // Keep Chrome's native Install app flow; never fall back to a URL shortcut.
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };

    const onInstalled = () => {
      setInstalled(true);
      setInstallPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  async function installApp() {
    if (!installPrompt || installing) return;
    setInstalling(true);
    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === 'accepted') setInstalled(true);
    } catch (error) {
      console.error('ARENAGG native install prompt failed:', error);
    } finally {
      setInstallPrompt(null);
      setInstalling(false);
    }
  }

  // Do not show a fake install button or offer Chrome's "Create shortcut" flow.
  if (installed || !installPrompt) return null;

  return (
    <button
      type="button"
      onClick={installApp}
      disabled={installing}
      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-cyan-300/35 bg-cyan-400/10 px-3.5 text-xs font-extrabold text-cyan-100 transition hover:border-cyan-200/70 hover:bg-cyan-300/15 disabled:cursor-wait disabled:opacity-60"
      aria-label="Install the ARENAGG app"
    >
      <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M10 2.5v10m0 0 3.5-3.5M10 12.5 6.5 9M3.5 14v2.5h13V14" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {installing ? 'Opening installer…' : 'Install app'}
    </button>
  );
}

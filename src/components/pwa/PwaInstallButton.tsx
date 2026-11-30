import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function PwaInstallButton() {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIos, setIsIos] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showIosInstructions, setShowIosInstructions] = useState(false);
  const [installError, setInstallError] = useState<string | null>(null);

  useEffect(() => {
    const navigatorWithStandalone = navigator as Navigator & { standalone?: boolean };
    const standalone = window.matchMedia('(display-mode: standalone)').matches || navigatorWithStandalone.standalone === true;
    const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent)
      || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

    setIsInstalled(standalone);
    setIsIos(ios);

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstall = async () => {
    setInstallError(null);
    if (isIos) {
      setShowIosInstructions(true);
      return;
    }

    if (!installPrompt) return;

    try {
      await installPrompt.prompt();
      const { outcome } = await installPrompt.userChoice;
      if (outcome === 'accepted') setIsInstalled(true);
    } catch (error: unknown) {
      setInstallError(error instanceof Error ? error.message : "L'installation a échoué.");
    } finally {
      setInstallPrompt(null);
    }
  };

  if (isInstalled || (!isIos && !installPrompt)) return null;

  return (
    <>
      <button
        type="button"
        onClick={handleInstall}
        className="ml-auto inline-flex shrink-0 items-center gap-2 rounded-lg border border-primary-200 px-2.5 py-2 text-sm font-semibold text-primary-700 transition-colors hover:bg-primary-50 sm:px-3 lg:ml-0"
        aria-label="Installer l’application MOSALA"
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline">Installer</span>
      </button>

      {installError && (
        <p
          className="fixed bottom-4 left-1/2 z-[110] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 shadow-lg"
          role="alert"
        >
          {installError}
        </p>
      )}

      {showIosInstructions && (
        <div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 p-4 sm:items-center"
          onClick={() => setShowIosInstructions(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="ios-install-title" className="text-lg font-bold text-ink-900">Installer MOSALA</h2>
                <p className="mt-2 text-sm leading-6 text-ink-600">
                  Dans Safari, touchez <strong>Partager</strong>, puis <strong>Sur l’écran d’accueil</strong> et confirmez avec <strong>Ajouter</strong>.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowIosInstructions(false)}
                className="rounded-lg p-2 text-ink-500 hover:bg-ink-50"
                aria-label="Fermer les instructions"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}

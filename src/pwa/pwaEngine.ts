export interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export interface PWAHooks {
  onInstallAvailable: (available: boolean) => void;
  onUpdateAvailable: (activateUpdate: () => void) => void;
  onNetworkChange: (online: boolean) => void;
}

export class PWAEngine {
  private deferredPrompt: BeforeInstallPromptEvent | null = null;
  private registration: ServiceWorkerRegistration | null = null;

  init(hooks: PWAHooks): void {
    hooks.onNetworkChange(navigator.onLine);
    window.addEventListener('online', () => hooks.onNetworkChange(true));
    window.addEventListener('offline', () => hooks.onNetworkChange(false));

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredPrompt = e as BeforeInstallPromptEvent;
      hooks.onInstallAvailable(true);
    });

    window.addEventListener('appinstalled', () => {
      this.deferredPrompt = null;
      hooks.onInstallAvailable(false);
    });

    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      window.addEventListener('load', () => this.registerServiceWorker(hooks));
    }
  }

  private async registerServiceWorker(hooks: PWAHooks): Promise<void> {
    try {
      const reg = await navigator.serviceWorker.register('./sw.js', { scope: './' });
      this.registration = reg;
      if (reg.waiting) this.notifyUpdate(reg.waiting, hooks);
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) {
            this.notifyUpdate(nw, hooks);
          }
        });
      });
      let refreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (refreshing) return;
        refreshing = true;
        window.location.reload();
      });
    } catch { /* Graceful degradation in embedded WebViews */ }
  }

  private notifyUpdate(worker: ServiceWorker, hooks: PWAHooks): void {
    hooks.onUpdateAvailable(() => worker.postMessage({ type: 'SKIP_WAITING' }));
  }

  async promptInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
    if (!this.deferredPrompt) return 'unavailable';
    await this.deferredPrompt.prompt();
    const { outcome } = await this.deferredPrompt.userChoice;
    if (outcome === 'accepted') this.deferredPrompt = null;
    return outcome;
  }

  async clearCaches(): Promise<void> {
    if (this.registration?.active) this.registration.active.postMessage({ type: 'CLEAR_CACHES' });
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    }
  }
}

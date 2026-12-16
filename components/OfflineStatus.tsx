'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';

type CacheState = 'preparing' | 'ready' | 'error';
type InstallPrompt = Event & { prompt: () => Promise<unknown> };

function subscribeToConnection(update: () => void) {
  window.addEventListener('online', update);
  window.addEventListener('offline', update);
  return () => {
    window.removeEventListener('online', update);
    window.removeEventListener('offline', update);
  };
}

function verifyController(worker: ServiceWorker): Promise<boolean> {
  return new Promise(resolve => {
    const channel = new MessageChannel();
    const finish = (ready: boolean) => {
      window.clearTimeout(timeout);
      channel.port1.close();
      resolve(ready);
    };
    const timeout = window.setTimeout(() => finish(false), 5000);
    channel.port1.onmessage = ({ data }) => finish(data === true);
    try {
      worker.postMessage('password-lab:check-offline', [channel.port2]);
    } catch {
      channel.port2.close();
      finish(false);
    }
  });
}

export default function OfflineStatus() {
  const [state, setState] = useState<CacheState>('preparing');
  const [installPrompt, setInstallPrompt] = useState<InstallPrompt>();
  const online = useSyncExternalStore(subscribeToConnection, () => navigator.onLine, () => true);

  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return;
    const listeners = new AbortController();
    const { signal } = listeners;
    const options = { signal };
    const timeout = window.setTimeout(() => setState(current => current === 'preparing' ? 'error' : current), 60_000);
    const report = (next: CacheState) => {
      if (!signal.aborted) setState(next);
    };

    window.addEventListener('beforeinstallprompt', event => {
      event.preventDefault();
      setInstallPrompt(event as InstallPrompt);
    }, options);
    window.addEventListener('appinstalled', () => setInstallPrompt(undefined), options);

    let currentProbe: ServiceWorker | null = null;
    const checkController = () => {
      const controller = navigator.serviceWorker.controller;
      if (!controller || controller === currentProbe) return;
      currentProbe = controller;
      const verify = () => {
        if (controller.state !== 'activated') return;
        void verifyController(controller).then(ready => {
          if (navigator.serviceWorker.controller === controller) report(ready ? 'ready' : 'error');
        });
      };
      if (controller.state === 'activated') verify();
      else controller.addEventListener('statechange', verify, options);
    };

    const register = async () => {
      if (!('serviceWorker' in navigator)) return report('error');
      navigator.serviceWorker.addEventListener('controllerchange', checkController, options);
      checkController();
      try {
        const registration = await navigator.serviceWorker.register('/service-worker.js', { updateViaCache: 'none' });
        if (signal.aborted) return;
        const watchInstall = () => {
          const installing = registration.installing;
          const checkInstall = () => {
            if (installing?.state === 'redundant' && !navigator.serviceWorker.controller) report('error');
          };
          installing?.addEventListener('statechange', checkInstall, options);
          checkInstall();
        };
        registration.addEventListener('updatefound', watchInstall, options);
        watchInstall();
        checkController();
      } catch {
        if (!navigator.serviceWorker.controller) report('error');
      }
    };
    void register();
    return () => {
      listeners.abort();
      window.clearTimeout(timeout);
    };
  }, []);

  if (process.env.NODE_ENV !== 'production') return null;
  const label = {
    preparing: 'جارٍ تجهيز العمل دون إنترنت',
    ready: online ? 'جاهز للعمل دون إنترنت' : 'تعمل الآن دون إنترنت',
    error: 'تعذّر تجهيز العمل دون إنترنت',
  }[state];

  return (
    <div className="lab-offline-tools" data-cache-state={state}>
      <p className="lab-offline-status" role="status">{label}</p>
      {state === 'ready' && installPrompt && (
        <button type="button" onClick={() => {
          setInstallPrompt(undefined);
          void installPrompt.prompt().catch(() => undefined);
        }}>تثبيت المختبر</button>
      )}
    </div>
  );
}
